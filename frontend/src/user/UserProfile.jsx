import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardList, LogOut, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchMyOrders, updateUserProfile } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';
import BillModal from '../components/BillModal';

const UserProfile = () => {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [billOrder, setBillOrder] = useState(null);

  useEffect(() => {
    fetchMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: form.address,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const res = await updateUserProfile(payload);
      setUser(res.user);
      setForm((p) => ({ ...p, currentPassword: '', newPassword: '' }));
      showToast('Profile updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/user/login', { replace: true });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem' }}>My Profile</h1>
          <p style={{ color: 'var(--brand-muted)', fontSize: '0.92rem' }}>
            Manage your contact information, order history, and restaurant bills.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/user/orders" className="btn btn-secondary">
            <ClipboardList size={16} /> My Orders & Tracking
          </Link>
          <button className="btn btn-danger" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div className="cart-layout">
        {/* View & Edit Profile */}
        <form className="panel-card" onSubmit={handleSave}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={19} /> Account Details
          </h2>

          <div className="form-group">
            <label className="form-label">Email (Read-only)</label>
            <input type="email" className="form-input" value={user?.email || ''} disabled />
          </div>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <input
              type="text"
              className="form-input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--brand-border)', margin: '18px 0' }} />
          <p style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 10 }}>
            Change Password (Optional)
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-input"
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* Order History & Bills Quick List */}
        <div className="panel-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.25rem' }}>Recent Order History</h2>
            <Link to="/user/orders" className="auth-link" style={{ fontSize: '0.86rem' }}>
              Live Track All
            </Link>
          </div>

          {orders.length === 0 ? (
            <p style={{ color: 'var(--brand-muted)' }}>No orders yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {orders.slice(0, 6).map((o) => (
                <div
                  key={o._id}
                  style={{
                    border: '1px solid var(--brand-border)',
                    borderRadius: 12,
                    padding: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <strong>{o.orderNumber}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--brand-muted)' }}>
                      {o.orderType} • ₹{o.totalAmount}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StatusBadge status={o.status} />
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setBillOrder(o)}
                    >
                      Bill
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {billOrder && (
        <BillModal
          order={billOrder}
          bill={billOrder.bill}
          onClose={() => setBillOrder(null)}
        />
      )}
    </div>
  );
};

export default UserProfile;
