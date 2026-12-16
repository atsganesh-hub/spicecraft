import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  createAdminTable,
  deleteAdminTable,
  fetchAdminTables,
  releaseAdminTable,
  updateAdminTable,
} from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';

const AdminTables = () => {
  const { showToast } = useToast();
  const [data, setData] = useState({
    tables: [],
    summary: { total: 0, available: 0, occupied: 0, reserved: 0 },
  });
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [location, setLocation] = useState('Main Dining Hall');

  const loadTables = async () => {
    const res = await fetchAdminTables();
    setData(res);
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await createAdminTable({ tableNumber, capacity, location });
      showToast(`Table ${tableNumber.toUpperCase()} added.`, 'success');
      setTableNumber('');
      loadTables();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAdminTable(id, { status });
      showToast(`Table status set to ${status}.`, 'info');
      loadTables();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleRelease = async (id) => {
    try {
      const res = await releaseAdminTable(id);
      showToast(res.message, 'success');
      loadTables();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id, num) => {
    if (!window.confirm(`Remove Table ${num}?`)) return;
    try {
      await deleteAdminTable(id);
      showToast(`Table ${num} removed.`, 'info');
      loadTables();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Table Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Configure dining tables, monitor live reservations, and release tables after guests finish dining.
          </p>
        </div>
      </div>

      {/* Table Summary Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Tables</div>
          <div className="kpi-value">{data.summary.total}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Available Tables</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>
            {data.summary.available}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Reserved Tables</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>
            {data.summary.reserved}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Occupied Tables</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>
            {data.summary.occupied}
          </div>
        </div>
      </div>

      {/* Add Table Form */}
      <form className="admin-card" style={{ marginBottom: 20 }} onSubmit={handleAddTable}>
        <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 12 }}>
          Add New Table
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 150px' }}>
            <label className="form-label">Table Number</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. T-09"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              required
            />
          </div>
          <div style={{ flex: '1 1 120px' }}>
            <label className="form-label">Seats</label>
            <input
              type="number"
              min="1"
              max="20"
              className="form-input"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              required
            />
          </div>
          <div style={{ flex: '2 1 200px' }}>
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> Add Table
          </button>
        </div>
      </form>

      {/* Tables List */}
      <div className="admin-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Table #</th>
                <th>Capacity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Active Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.tables.map((t) => (
                <tr key={t._id}>
                  <td>
                    <strong>{t.tableNumber}</strong>
                  </td>
                  <td>{t.capacity} Seats</td>
                  <td>{t.location}</td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                  <td>
                    {t.currentOrder ? (
                      <div style={{ fontSize: '0.82rem' }}>
                        <strong>{t.currentOrder.orderNumber}</strong>
                        <div style={{ color: '#64748b' }}>
                          {t.currentOrder.user?.name || 'Guest'}
                        </div>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <select
                        className="form-input"
                        style={{ width: 'auto', padding: '5px 8px', fontSize: '0.82rem' }}
                        value={t.status}
                        onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Occupied">Occupied</option>
                      </select>
                      {t.status !== 'Available' && (
                        <button className="btn btn-success btn-sm" onClick={() => handleRelease(t._id)}>
                          <RotateCcw size={13} /> Release Table
                        </button>
                      )}
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(t._id, t.tableNumber)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminTables;
