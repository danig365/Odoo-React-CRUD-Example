// client/src/App.js
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, AlertCircle, RefreshCw, Calendar, Users } from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('appointments'); // 'partners' or 'appointments'
  
  // Partners state
  const [partners, setPartners] = useState([]);
  const [partnerFormData, setPartnerFormData] = useState({ name: '', email: '', phone: '' });
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  
  // Appointments state
  const [appointments, setAppointments] = useState([]);
  const [appointmentFormData, setAppointmentFormData] = useState({
    name: '',
    start: '',
    stop: '',
    description: '',
    location: '',
    partner_ids: [],
    allday: false
  });
  const [editingAppointmentId, setEditingAppointmentId] = useState(null);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  
  // Common state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
// Helper to convert datetime-local format to Odoo format
const formatDateTimeForOdoo = (dateTimeLocal) => {
  if (!dateTimeLocal) return '';
  return dateTimeLocal.replace('T', ' ') + ':00'; // Convert '2025-10-02T14:57' to '2025-10-02 14:57:00'
};
  // ========================================
  // PARTNERS CRUD OPERATIONS
  // ========================================

  const fetchPartners = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/records`);
      const data = await response.json();
      
      if (data.success) {
        setPartners(data.data || []);
      } else {
        setError(data.error || 'Failed to fetch partners');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const createPartner = async () => {
    if (!partnerFormData.name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/records/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partnerFormData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Partner created successfully!');
        await fetchPartners();
        resetPartnerForm();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to create partner');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePartner = async () => {
    if (!partnerFormData.name.trim()) {
      setError('Name is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/records/${editingPartnerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partnerFormData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Partner updated successfully!');
        await fetchPartners();
        resetPartnerForm();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to update partner');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deletePartner = async (id) => {
    if (!window.confirm('Are you sure you want to delete this partner?')) return;

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/records/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Partner deleted successfully!');
        await fetchPartners();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete partner');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEditPartner = (partner) => {
    setEditingPartnerId(partner.id);
    setPartnerFormData({
      name: partner.name || '',
      email: partner.email || '',
      phone: partner.phone || ''
    });
    setShowPartnerForm(true);
    setError('');
  };

  const resetPartnerForm = () => {
    setEditingPartnerId(null);
    setShowPartnerForm(false);
    setPartnerFormData({ name: '', email: '', phone: '' });
    setError('');
  };

  // ========================================
  // APPOINTMENTS CRUD OPERATIONS
  // ========================================

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/appointments`);
      const data = await response.json();
      
      if (data.success) {
        setAppointments(data.data || []);
      } else {
        setError(data.error || 'Failed to fetch appointments');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async () => {
    if (!appointmentFormData.name.trim()) {
      setError('Appointment name is required');
      return;
    }
    if (!appointmentFormData.start) {
      setError('Start date/time is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/appointments/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
  ...appointmentFormData,
  start: formatDateTimeForOdoo(appointmentFormData.start),
  stop: appointmentFormData.stop ? formatDateTimeForOdoo(appointmentFormData.stop) : formatDateTimeForOdoo(appointmentFormData.start)
})
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Appointment created successfully!');
        await fetchAppointments();
        resetAppointmentForm();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to create appointment');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointment = async () => {
    if (!appointmentFormData.name.trim()) {
      setError('Appointment name is required');
      return;
    }
    if (!appointmentFormData.start) {
      setError('Start date/time is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/appointments/${editingAppointmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
  ...appointmentFormData,
  start: formatDateTimeForOdoo(appointmentFormData.start),
  stop: appointmentFormData.stop ? formatDateTimeForOdoo(appointmentFormData.stop) : formatDateTimeForOdoo(appointmentFormData.start)
})
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Appointment updated successfully!');
        await fetchAppointments();
        resetAppointmentForm();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to update appointment');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/appointments/${id}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Appointment deleted successfully!');
        await fetchAppointments();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to delete appointment');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEditAppointment = (appointment) => {
    setEditingAppointmentId(appointment.id);
    setAppointmentFormData({
      name: appointment.name || '',
      start: appointment.start || '',
      stop: appointment.stop || '',
      description: appointment.description || '',
      location: appointment.location || '',
      partner_ids: appointment.partner_ids || [],
      allday: appointment.allday || false
    });
    setShowAppointmentForm(true);
    setError('');
  };

  const resetAppointmentForm = () => {
    setEditingAppointmentId(null);
    setShowAppointmentForm(false);
    setAppointmentFormData({
      name: '',
      start: '',
      stop: '',
      description: '',
      location: '',
      partner_ids: [],
      allday: false
    });
    setError('');
  };

  // Format datetime for display
  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Load data on component mount and tab change
  useEffect(() => {
    if (activeTab === 'partners') {
      fetchPartners();
    } else if (activeTab === 'appointments') {
      fetchAppointments();
      // Also load partners for the attendees dropdown
      if (partners.length === 0) {
        fetchPartners();
      }
    }
  },[activeTab,partners.length]);

  return (
    <div className="app-container">
      <div className="content-wrapper">
        <div className="card">
          {/* Header with Tabs */}
          <div className="header">
            <div>
              <h1 className="title">Odoo CRUD Application</h1>
              <p className="subtitle">Managing Partners & Appointments on Odoo Backend</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'appointments' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('appointments');
                resetAppointmentForm();
                setError('');
              }}
            >
              <Calendar size={18} />
              Appointments
            </button>
            <button
              className={`tab ${activeTab === 'partners' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('partners');
                resetPartnerForm();
                setError('');
              }}
            >
              <Users size={18} />
              Partners
            </button>
          </div>

          {/* Action Buttons */}
          <div className="header-actions">
            <button
              onClick={activeTab === 'partners' ? fetchPartners : fetchAppointments}
              className="btn btn-secondary"
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw size={20} />
            </button>
            <button
              onClick={() => {
                if (activeTab === 'partners') {
                  resetPartnerForm();
                  setShowPartnerForm(!showPartnerForm);
                } else {
                  resetAppointmentForm();
                  setShowAppointmentForm(!showAppointmentForm);
                }
              }}
              className="btn btn-primary"
              disabled={loading}
            >
              <Plus size={20} />
              Add New
            </button>
          </div>

          {/* Success Message */}
          {success && (
            <div className="alert alert-success">
              {success}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="alert alert-error">
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          {/* PARTNERS TAB CONTENT */}
          {activeTab === 'partners' && (
            <>
              {/* Partner Form */}
              {showPartnerForm && (
                <div className="form-container">
                  <h3 className="form-title">
                    {editingPartnerId ? 'Edit Partner' : 'Add New Partner'}
                  </h3>
                  <div className="form-grid">
                    <input
                      type="text"
                      placeholder="Name *"
                      value={partnerFormData.name}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, name: e.target.value })}
                      className="input"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={partnerFormData.email}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, email: e.target.value })}
                      className="input"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={partnerFormData.phone}
                      onChange={(e) => setPartnerFormData({ ...partnerFormData, phone: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div className="form-actions">
                    <button
                      onClick={editingPartnerId ? updatePartner : createPartner}
                      className="btn btn-success"
                      disabled={loading || !partnerFormData.name}
                    >
                      <Save size={18} />
                      {editingPartnerId ? 'Update' : 'Create'}
                    </button>
                    <button
                      onClick={resetPartnerForm}
                      className="btn btn-gray"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && !showPartnerForm && (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p className="loading-text">Loading...</p>
                </div>
              )}

              {/* Empty State */}
              {!loading && partners.length === 0 && (
                <div className="empty-state">
                  No partners found. Add your first partner!
                </div>
              )}

              {/* Partners Table */}
              {!loading && partners.length > 0 && (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partners.map((partner) => (
                        <tr key={partner.id}>
                          <td className="td-id">{partner.id}</td>
                          <td className="td-name">{partner.name}</td>
                          <td className="td-text">{partner.email || '-'}</td>
                          <td className="td-text">{partner.phone || '-'}</td>
                          <td className="td-actions">
                            <button
                              onClick={() => startEditPartner(partner)}
                              className="action-btn action-edit"
                              disabled={loading}
                            >
                              <Edit2 size={16} />
                              Edit
                            </button>
                            <button
                              onClick={() => deletePartner(partner.id)}
                              className="action-btn action-delete"
                              disabled={loading}
                            >
                              <Trash2 size={16} />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* APPOINTMENTS TAB CONTENT */}
          {activeTab === 'appointments' && (
            <>
              {/* Appointment Form */}
              {showAppointmentForm && (
                <div className="form-container">
                  <h3 className="form-title">
                    {editingAppointmentId ? 'Edit Appointment' : 'Add New Appointment'}
                  </h3>
                  <div className="form-grid">
                    <input
                      type="text"
                      placeholder="Appointment Name *"
                      value={appointmentFormData.name}
                      onChange={(e) => setAppointmentFormData({ ...appointmentFormData, name: e.target.value })}
                      className="input"
                    />
                    <input
                      type="datetime-local"
                      placeholder="Start Date/Time *"
                      value={appointmentFormData.start}
                      onChange={(e) => setAppointmentFormData({ ...appointmentFormData, start: e.target.value })}
                      className="input"
                    />
                    <input
                      type="datetime-local"
                      placeholder="End Date/Time"
                      value={appointmentFormData.stop}
                      onChange={(e) => setAppointmentFormData({ ...appointmentFormData, stop: e.target.value })}
                      className="input"
                    />
                    <input
                      type="text"
                      placeholder="Location"
                      value={appointmentFormData.location}
                      onChange={(e) => setAppointmentFormData({ ...appointmentFormData, location: e.target.value })}
                      className="input"
                    />
                    <textarea
                      placeholder="Description"
                      value={appointmentFormData.description}
                      onChange={(e) => setAppointmentFormData({ ...appointmentFormData, description: e.target.value })}
                      className="input textarea"
                      rows="3"
                    />
                    <div className="checkbox-container">
                      <label>
                        <input
                          type="checkbox"
                          checked={appointmentFormData.allday}
                          onChange={(e) => setAppointmentFormData({ ...appointmentFormData, allday: e.target.checked })}
                        />
                        <span className="checkbox-label">All Day Event</span>
                      </label>
                    </div>
                  </div>
                  <div className="form-actions">
                    <button
                      onClick={editingAppointmentId ? updateAppointment : createAppointment}
                      className="btn btn-success"
                      disabled={loading || !appointmentFormData.name || !appointmentFormData.start}
                    >
                      <Save size={18} />
                      {editingAppointmentId ? 'Update' : 'Create'}
                    </button>
                    <button
                      onClick={resetAppointmentForm}
                      className="btn btn-gray"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && !showAppointmentForm && (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p className="loading-text">Loading...</p>
                </div>
              )}

              {/* Empty State */}
              {!loading && appointments.length === 0 && (
                <div className="empty-state">
                  No appointments found. Add your first appointment!
                </div>
              )}

              {/* Appointments Table */}
              {!loading && appointments.length > 0 && (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Start</th>
                        <th>End</th>
                        <th>Location</th>
                        <th>All Day</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((appointment) => (
                        <tr key={appointment.id}>
                          <td className="td-id">{appointment.id}</td>
                          <td className="td-name">{appointment.name}</td>
                          <td className="td-text">{formatDateTime(appointment.start)}</td>
                          <td className="td-text">{formatDateTime(appointment.stop)}</td>
                          <td className="td-text">{appointment.location || '-'}</td>
                          <td className="td-text">{appointment.allday ? 'Yes' : 'No'}</td>
                          <td className="td-actions">
                            <button
                              onClick={() => startEditAppointment(appointment)}
                              className="action-btn action-edit"
                              disabled={loading}
                            >
                              <Edit2 size={16} />
                              Edit
                            </button>
                            <button
                              onClick={() => deleteAppointment(appointment.id)}
                              className="action-btn action-delete"
                              disabled={loading}
                            >
                              <Trash2 size={16} />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;