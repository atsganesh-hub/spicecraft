import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings } from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useRestaurant } from '../context/RestaurantContext';
import { useToast } from '../components/Toast';

const AdminSettings = () => {
  const { setSettings: setGlobalSettings } = useRestaurant();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    restaurantName: '',
    tagline: '',
    description: '',
    address: '',
    phone: '',
    email: '',
    mapLink: '',
    openingTime: '',
    closingTime: '',
    isOpen: true,
    taxPercentage: 5,
    logoUrl: '',
    bannerImage: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAdminSettings().then((res) => {
      if (res.settings) {
        setForm({
          restaurantName: res.settings.restaurantName || '',
          tagline: res.settings.tagline || '',
          description: res.settings.description || '',
          address: res.settings.address || '',
          phone: res.settings.phone || '',
          email: res.settings.email || '',
          mapLink: res.settings.mapLink || '',
          openingTime: res.settings.openingTime || '',
          closingTime: res.settings.closingTime || '',
          isOpen: Boolean(res.settings.isOpen),
          taxPercentage: res.settings.taxPercentage ?? 5,
          logoUrl: res.settings.logo || '',
          bannerImage: res.settings.bannerImage || '',
        });
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'logoUrl') fd.append(k, String(v));
      });
      if (logoFile) {
        fd.append('logo', logoFile);
      } else {
        fd.append('logoUrl', form.logoUrl);
      }
      const res = await updateAdminSettings(fd);
      setGlobalSettings(res.settings);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Restaurant Settings</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Configure branding, hours, contact info, and Open / Closed ordering status.
          </p>
        </div>
      </div>

      <form className="admin-card" onSubmit={handleSubmit} style={{ maxWidth: 820 }}>
        {/* Open / Closed Master Switch */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: form.isOpen ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${form.isOpen ? '#bbf7d0' : '#fecaca'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
          }}
        >
          <div>
            <strong style={{ fontSize: '1.02rem' }}>
              Restaurant Status: {form.isOpen ? 'OPEN (Accepting Orders)' : 'CLOSED (Ordering Paused)'}
            </strong>
            <p style={{ fontSize: '0.84rem', color: '#475569' }}>
              When closed, customers cannot place new Dine-in or Takeaway orders.
            </p>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.isOpen}
              onChange={(e) => setForm({ ...form, isOpen: e.target.checked })}
              style={{ width: 20, height: 20 }}
            />
            Open
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Restaurant Name</label>
            <input
              type="text"
              className="form-input"
              value={form.restaurantName}
              onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Tagline</label>
            <input
              type="text"
              className="form-input"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-input"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Contact Phone</label>
            <input
              type="text"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Restaurant Address</label>
          <input
            type="text"
            className="form-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Opening Time</label>
            <input
              type="text"
              className="form-input"
              value={form.openingTime}
              onChange={(e) => setForm({ ...form, openingTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Closing Time</label>
            <input
              type="text"
              className="form-input"
              value={form.closingTime}
              onChange={(e) => setForm({ ...form, closingTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Tax Percentage (%)</label>
            <input
              type="number"
              min="0"
              max="30"
              className="form-input"
              value={form.taxPercentage}
              onChange={(e) => setForm({ ...form, taxPercentage: Number(e.target.value) })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Upload Restaurant Logo</label>
            <input
              type="file"
              accept="image/*"
              className="form-input"
              onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Google Maps Link</label>
            <input
              type="url"
              className="form-input"
              value={form.mapLink}
              onChange={(e) => setForm({ ...form, mapLink: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Updating...' : 'Save Restaurant Settings'}
        </button>
      </form>
    </div>
  );
};

export default AdminSettings;
