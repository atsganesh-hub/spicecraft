import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import {
  createAdminOffer,
  deleteAdminOffer,
  fetchAdminOffers,
  updateAdminOffer,
} from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';

const EMPTY_OFFER = {
  title: '',
  code: '',
  description: '',
  discountPercentage: 15,
  minOrderAmount: 0,
  validFrom: new Date().toISOString().slice(0, 10),
  validUntil: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  isActive: true,
};

const AdminOffers = () => {
  const { showToast } = useToast();
  const [offers, setOffers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_OFFER);

  const loadOffers = async () => {
    const res = await fetchAdminOffers();
    setOffers(res.offers || []);
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_OFFER);
    setModalOpen(true);
  };

  const openEdit = (o) => {
    setEditingId(o._id);
    setForm({
      title: o.title,
      code: o.code,
      description: o.description || '',
      discountPercentage: o.discountPercentage,
      minOrderAmount: o.minOrderAmount || 0,
      validFrom: o.validFrom ? o.validFrom.slice(0, 10) : '',
      validUntil: o.validUntil ? o.validUntil.slice(0, 10) : '',
      isActive: o.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAdminOffer(editingId, form);
        showToast('Offer updated.', 'success');
      } else {
        await createAdminOffer(form);
        showToast('Offer created and published to User Home.', 'success');
      }
      setModalOpen(false);
      loadOffers();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this offer?')) return;
    await deleteAdminOffer(id);
    showToast('Offer deleted.', 'info');
    loadOffers();
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Offers & Discounts</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Create promotional discount codes displayed automatically on the Customer Home Page.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Create Offer
        </button>
      </div>

      <div className="admin-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o._id}>
                  <td>
                    <strong>{o.title}</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{o.description}</div>
                  </td>
                  <td>
                    <span className="offer-code-chip">{o.code}</span>
                  </td>
                  <td>
                    <strong>{o.discountPercentage}% OFF</strong>
                  </td>
                  <td>₹{o.minOrderAmount}</td>
                  <td>{new Date(o.validUntil).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${o.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {o.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(o)}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o._id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Offer' : 'Create New Offer'}</h2>
              <button className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Offer Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">Promo Code</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    className="form-input"
                    value={form.discountPercentage}
                    onChange={(e) => setForm({ ...form, discountPercentage: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Min Order (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">Valid From</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.validFrom}
                    onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Valid Until</label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.validUntil}
                    onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                    required
                  />
                </div>
              </div>
              <label style={{ display: 'block', marginBottom: 16 }}>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />{' '}
                Active Offer
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOffers;
