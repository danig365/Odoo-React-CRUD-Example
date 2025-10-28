// server.js - Backend Proxy Server for Odoo API with XML-RPC Authentication
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const xmlrpc = require('xmlrpc');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Odoo Configuration from environment variables
const ODOO_URL = process.env.ODOO_URL || 'https://cognisol.odoo.com';
const DB_NAME = process.env.ODOO_DB || 'cognisol';
const USERNAME = process.env.ODOO_USERNAME || 'gdanish365@gmail.com';
const API_KEY = process.env.ODOO_API_KEY || 'd93a64076befcc7b8ac9ef99131c8ddee5dfad35';

console.log('🔧 Configuration loaded:');
console.log('  ODOO_URL:', ODOO_URL);
console.log('  DB_NAME:', DB_NAME);
console.log('  USERNAME:', USERNAME);
console.log('  API_KEY:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT SET');

// Parse Odoo URL
const odooUrlObj = new URL(ODOO_URL);
const isSecure = odooUrlObj.protocol === 'https:';
const odooHost = odooUrlObj.hostname;
const odooPort = odooUrlObj.port || (isSecure ? 443 : 80);

console.log('  Host:', odooHost);
console.log('  Port:', odooPort);
console.log('  Secure:', isSecure);

// Create XML-RPC clients
const commonClient = isSecure 
  ? xmlrpc.createSecureClient({ host: odooHost, port: odooPort, path: '/xmlrpc/2/common' })
  : xmlrpc.createClient({ host: odooHost, port: odooPort, path: '/xmlrpc/2/common' });

const objectClient = isSecure
  ? xmlrpc.createSecureClient({ host: odooHost, port: odooPort, path: '/xmlrpc/2/object' })
  : xmlrpc.createClient({ host: odooHost, port: odooPort, path: '/xmlrpc/2/object' });

// Store authenticated user ID
let uid = null;

// Helper function to authenticate
async function authenticate() {
  console.log('\n🔐 Authenticating with Odoo...');
  return new Promise((resolve, reject) => {
    commonClient.methodCall('authenticate', [DB_NAME, USERNAME, API_KEY, {}], (error, value) => {
      if (error) {
        console.error('❌ Authentication error:', error);
        reject(error);
      } else {
        uid = value;
        console.log('✅ Authentication successful. UID:', uid);
        if (!uid) {
          console.error('❌ Authentication failed: Invalid credentials');
          reject(new Error('Invalid credentials - check your username and API key'));
        } else {
          resolve(uid);
        }
      }
    });
  });
}

// Helper function to execute Odoo methods
async function executeKw(model, method, args, kwargs = {}) {
  console.log('\n📤 Executing Odoo method:');
  console.log('  Model:', model);
  console.log('  Method:', method);
  console.log('  Args:', JSON.stringify(args, null, 2));
  console.log('  Kwargs:', JSON.stringify(kwargs, null, 2));

  if (!uid) {
    await authenticate();
  }

  return new Promise((resolve, reject) => {
    const params = [DB_NAME, uid, API_KEY, model, method, args, kwargs];
    console.log('  Full params:', JSON.stringify(params, null, 2));

    objectClient.methodCall('execute_kw', params, (error, value) => {
      if (error) {
        console.error('❌ Method execution error:', error);
        reject(error);
      } else {
        console.log('✅ Method executed successfully');
        console.log('  Result:', JSON.stringify(value, null, 2));
        resolve(value);
      }
    });
  });
}

// Authenticate endpoint
app.post('/api/authenticate', async (req, res) => {
  console.log('\n🔐 Authentication request received');
  try {
    const result = await authenticate();
    console.log('✅ Authentication endpoint successful');
    res.json({ success: true, data: { uid: result } });
  } catch (error) {
    console.error('❌ Authentication endpoint failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========================================
// PARTNERS CRUD ENDPOINTS
// ========================================

// Create partner record endpoint
app.post('/api/records/create', async (req, res) => {
  console.log('\n📝 Create partner record request received');
  console.log('   Body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { name, email, phone } = req.body;
    
    if (!name) {
      throw new Error('Name is required');
    }

    console.log('   Creating partner record with data:', { name, email, phone });
    
    const recordData = { name };
    if (email) recordData.email = email;
    if (phone) recordData.phone = phone;

    const result = await executeKw('res.partner', 'create', [recordData]);

    console.log('✅ Partner record created successfully. ID:', result);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Create partner record failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Read partner records endpoint
app.get('/api/records', async (req, res) => {
  console.log('\n📖 Read partner records request received');
  
  try {
    console.log('   Fetching partner records...');
    
    // Search for records (returns IDs)
    const ids = await executeKw('res.partner', 'search', [[]], { limit: 100 });
    console.log(`   Found ${ids.length} partner record IDs`);

    // Read record details
    const records = await executeKw('res.partner', 'read', [ids, ['id', 'name', 'email', 'phone']]);

    console.log(`✅ Retrieved ${records.length} partner records`);
    res.json({ success: true, data: records });
  } catch (error) {
    console.error('❌ Read partner records failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update partner record endpoint
app.put('/api/records/:id', async (req, res) => {
  console.log('\n✏️ Update partner record request received');
  console.log('   ID:', req.params.id);
  console.log('   Body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { id } = req.params;
    const { name, email, phone } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (email !== undefined) updateData.email = email || false;
    if (phone !== undefined) updateData.phone = phone || false;

    console.log('   Updating partner record:', parseInt(id), updateData);
    
    const result = await executeKw('res.partner', 'write', [[parseInt(id)], updateData]);

    console.log('✅ Partner record updated successfully');
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Update partner record failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete partner record endpoint
app.delete('/api/records/:id', async (req, res) => {
  console.log('\n🗑️ Delete partner record request received');
  console.log('   ID:', req.params.id);
  
  try {
    const { id } = req.params;

    console.log('   Deleting partner record:', parseInt(id));
    
    const result = await executeKw('res.partner', 'unlink', [[parseInt(id)]]);

    console.log('✅ Partner record deleted successfully');
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Delete partner record failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ========================================
// APPOINTMENTS/CALENDAR CRUD ENDPOINTS
// ========================================

// Create appointment endpoint
app.post('/api/appointments/create', async (req, res) => {
  console.log('\n📅 Create appointment request received');
  console.log('   Body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { name, start, stop, description, location, partner_ids, allday } = req.body;
    
    if (!name) {
      throw new Error('Appointment name is required');
    }
    if (!start) {
      throw new Error('Start date/time is required');
    }

    console.log('   Creating appointment with data:', { name, start, stop, description });
    
    const appointmentData = { 
      name,
      start,
      stop: stop || start, // If no stop time, use start time
    };
    
    if (description) appointmentData.description = description;
    if (location) appointmentData.location = location;
    if (allday !== undefined) appointmentData.allday = allday;
    
    // Add partner_ids if provided (attendees)
    if (partner_ids && Array.isArray(partner_ids) && partner_ids.length > 0) {
      // Use special Odoo syntax for many2many: [[6, 0, [id1, id2, ...]]]
      appointmentData.partner_ids = [[6, 0, partner_ids]];
    }

    const result = await executeKw('calendar.event', 'create', [appointmentData]);

    console.log('✅ Appointment created successfully. ID:', result);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Create appointment failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Read appointments endpoint
app.get('/api/appointments', async (req, res) => {
  console.log('\n📖 Read appointments request received');
  
  try {
    const { start_date, end_date } = req.query;
    console.log('   Query params:', { start_date, end_date });
    
    // Build domain filter
    let domain = [];
    if (start_date) {
      domain.push(['start', '>=', start_date]);
    }
    if (end_date) {
      domain.push(['stop', '<=', end_date]);
    }
    
    console.log('   Fetching appointments with domain:', domain);
    
    // Search for appointments (returns IDs)
    const ids = await executeKw('calendar.event', 'search', [domain], { limit: 100, order: 'start desc' });
    console.log(`   Found ${ids.length} appointment IDs`);

    if (ids.length === 0) {
      console.log('✅ No appointments found');
      return res.json({ success: true, data: [] });
    }

    // Read appointment details - specify fields to avoid singleton error
    const fields = ['id', 'name', 'start', 'stop', 'description', 'location', 'allday', 'partner_ids', 'user_id'];
    const appointments = await executeKw('calendar.event', 'read', [ids, fields]);

    console.log(`✅ Retrieved ${appointments.length} appointments`);
    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('❌ Read appointments failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single appointment endpoint
app.get('/api/appointments/:id', async (req, res) => {
  console.log('\n📖 Read single appointment request received');
  console.log('   ID:', req.params.id);
  
  try {
    const { id } = req.params;
    
    // Read appointment details
    const fields = ['id', 'name', 'start', 'stop', 'description', 'location', 'allday', 'partner_ids', 'user_id'];
    const appointments = await executeKw('calendar.event', 'read', [[parseInt(id)], fields]);

    if (appointments.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    console.log('✅ Retrieved appointment');
    res.json({ success: true, data: appointments[0] });
  } catch (error) {
    console.error('❌ Read appointment failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update appointment endpoint
app.put('/api/appointments/:id', async (req, res) => {
  console.log('\n✏️ Update appointment request received');
  console.log('   ID:', req.params.id);
  console.log('   Body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { id } = req.params;
    const { name, start, stop, description, location, partner_ids, allday } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (start) updateData.start = start;
    if (stop) updateData.stop = stop;
    if (description !== undefined) updateData.description = description || false;
    if (location !== undefined) updateData.location = location || false;
    if (allday !== undefined) updateData.allday = allday;
    
    // Update partner_ids if provided
    if (partner_ids !== undefined) {
      if (Array.isArray(partner_ids) && partner_ids.length > 0) {
        updateData.partner_ids = [[6, 0, partner_ids]];
      } else {
        updateData.partner_ids = [[5]]; // Remove all partners
      }
    }

    console.log('   Updating appointment:', parseInt(id), updateData);
    
    const result = await executeKw('calendar.event', 'write', [[parseInt(id)], updateData]);

    console.log('✅ Appointment updated successfully');
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Update appointment failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete appointment endpoint
app.delete('/api/appointments/:id', async (req, res) => {
  console.log('\n🗑️ Delete appointment request received');
  console.log('   ID:', req.params.id);
  
  try {
    const { id } = req.params;

    console.log('   Deleting appointment:', parseInt(id));
    
    const result = await executeKw('calendar.event', 'unlink', [[parseInt(id)]]);

    console.log('✅ Appointment deleted successfully');
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('❌ Delete appointment failed:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  console.log('💓 Health check requested');
  res.json({ 
    status: 'ok', 
    message: 'Server is running',
    authenticated: !!uid,
    uid: uid
  });
});

app.listen(PORT, () => {
  console.log('\n🚀 Odoo Proxy Server running on http://localhost:' + PORT);
  console.log('📡 Connected to Odoo:', ODOO_URL);
  console.log('🗄️  Database:', DB_NAME);
  console.log('👤 Username:', USERNAME);
  console.log('🔑 API Key:', API_KEY ? 'SET' : 'NOT SET');
  console.log('\n📋 Available endpoints:');
  console.log('   POST   /api/authenticate');
  console.log('\n   Partners:');
  console.log('   POST   /api/records/create');
  console.log('   GET    /api/records');
  console.log('   PUT    /api/records/:id');
  console.log('   DELETE /api/records/:id');
  console.log('\n   Appointments:');
  console.log('   POST   /api/appointments/create');
  console.log('   GET    /api/appointments');
  console.log('   GET    /api/appointments/:id');
  console.log('   PUT    /api/appointments/:id');
  console.log('   DELETE /api/appointments/:id');
  console.log('\n   GET    /api/health');
  console.log('\n✨ Ready to accept requests!\n');
});