// test-connection.js
// Run this in your ROOT directory to test Odoo connection
require('dotenv').config();
const fetch = require('node-fetch');

const ODOO_URL = process.env.ODOO_URL || 'https://cognisol.odoo.com';
const DB_NAME = process.env.ODOO_DB || 'cognisol';
const USERNAME = process.env.ODOO_USERNAME || 'gdanish365@gmail.com';
const API_KEY = process.env.ODOO_API_KEY;

async function testConnection() {
  console.log('🔍 Testing Odoo Connection...\n');
  console.log('Configuration:');
  console.log('- URL:', ODOO_URL);
  console.log('- Database:', DB_NAME);
  console.log('- Username:', USERNAME);
  console.log('- API Key:', API_KEY ? '***' + API_KEY.slice(-4) : 'NOT SET');
  console.log('\n---\n');

  try {
    console.log('📡 Attempting authentication...');
    
    const response = await fetch(`${ODOO_URL}/web/session/authenticate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'call',
        params: {
          db: DB_NAME,
          login: USERNAME,
          password: API_KEY,
        },
        id: 1
      })
    });

    const data = await response.json();
    
    console.log('\n📦 Response received:');
    console.log(JSON.stringify(data, null, 2));
    
    if (data.error) {
      console.log('\n❌ Authentication FAILED');
      console.log('Error:', data.error.data?.message || data.error.message);
      console.log('\nPossible issues:');
      console.log('1. Wrong database name');
      console.log('2. Wrong username');
      console.log('3. Wrong password/API key');
      console.log('4. Odoo instance not accessible');
    } else if (data.result && data.result.uid) {
      console.log('\n✅ Authentication SUCCESSFUL!');
      console.log('User ID:', data.result.uid);
      console.log('Username:', data.result.username);
      console.log('Database:', data.result.db);
    } else {
      console.log('\n⚠️  Unexpected response format');
    }
  } catch (error) {
    console.log('\n❌ Connection FAILED');
    console.log('Error:', error.message);
    console.log('\nPossible issues:');
    console.log('1. No internet connection');
    console.log('2. Odoo URL is incorrect');
    console.log('3. Firewall blocking connection');
    console.log('4. Odoo server is down');
  }
}

testConnection();