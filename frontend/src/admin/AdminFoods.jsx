import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import {
  createAdminFood,
  deleteAdminFood,
  fetchAdminFoods,
  toggleAdminFoodAvailability,
  updateAdminFood,
} from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';

const CATEGORIES = ['Biryani', 'Starters', 'Meals', 'Chinese', 'Desserts', 'Drinks'];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Biryani',
  isVeg: true,
  isAvailable: true,
  isFamous: false,
  isTodaysSpecial: false,
  isPopular: false,
  imageUrl: '',
};

const AdminFoods = () => {
  const { showToast } = useToast();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadFoods = async () => {
    try {
      const res = await fetchAdminFoods();
      setFoods(res.foods || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFoods();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (food) => {
    setEditingId(food._id);
    setForm({
      name: food.name,
      description: food.description,
      price: food.price,
      category: food.category,
      isVeg: food.isVeg,
      isAvailable: food.isAvailable,
      isFamous: food.isFamous,
      isTodaysSpecial: food.isTodaysSpecial,
      isPopular: food.isPopular,
      imageUrl: food.image || '',
    });
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('price', form.price);
      fd.append('category', form.category);
      fd.append('isVeg', String(form.isVeg));
      fd.append('isAvailable', String(form.isAvailable));
      fd.append('isFamous', String(form.isFamous));
      fd.append('isTodaysSpecial', String(form.isTodaysSpecial));
      fd.append('isPopular', String(form.isPopular));
      if (imageFile) {
        fd.append('image', imageFile);
      } else if (form.imageUrl) {
        fd.append('imageUrl', form.imageUrl);
      }

      if (editingId) {
        await updateAdminFood(editingId, fd);
        showToast('Dish updated successfully.', 'success');
      } else {
        await createAdminFood(fd);
        showToast('New dish added to menu.', 'success');
      }
      setModalOpen(false);
      loadFoods();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleAdminFoodAvailability(id);
      showToast(res.message, 'info');
      loadFoods();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from the menu?`)) return;
    try {
      await deleteAdminFood(id);
      showToast('Dish deleted.', 'info');
      loadFoods();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Food Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Add, edit, or mark dishes Available / Out of Stock. Changes appear immediately on the customer menu.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add New Dish
        </button>
      </div>

      <div className="admin-card">
        {loading ? (
          <div className="loading-screen">
            <div className="spinner" />
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Highlights</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((food) => (
                  <tr key={food._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {food.image && (
                          <img
                            src={food.image}
                            alt={food.name}
                            style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }}
                          />
                        )}
                        <div>
                          <strong>{food.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: '#64748b', maxWidth: 260 }}>
                            {food.description.slice(0, 65)}...
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{food.category}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span className={food.isVeg ? 'veg-dot' : 'nonveg-dot'} />
                        {food.isVeg ? 'Veg' : 'Non-Veg'}
                      </span>
                    </td>
                    <td>
                      <strong>₹{food.price}</strong>
                    </td>
                    <td>
                      <button
                        className={`badge ${food.isAvailable ? 'badge-success' : 'badge-danger'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => handleToggle(food._id)}
                        title="Click to toggle availability"
                      >
                        {food.isAvailable ? 'Available' : 'Out of Stock'}
                      </button>
                    </td>
                    <td style={{ fontSize: '0.76rem', color: '#475569' }}>
                      {[
                        food.isFamous && 'Famous',
                        food.isTodaysSpecial && 'Special',
                        food.isPopular && 'Popular',
                      ]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(food)}>
                          <Edit2 size={14} /> Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(food._id, food.name)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Dish Details' : 'Add New Dish'}</h2>
              <button className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Food Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Diet Type</label>
                  <select
                    className="form-input"
                    value={form.isVeg ? 'true' : 'false'}
                    onChange={(e) => setForm({ ...form, isVeg: e.target.value === 'true' })}
                  >
                    <option value="true">Veg</option>
                    <option value="false">Non-Veg</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Upload Food Photo (Cloudinary / Local)</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Or Image URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 18, fontSize: '0.88rem' }}>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />{' '}
                  Available
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isFamous}
                    onChange={(e) => setForm({ ...form, isFamous: e.target.checked })}
                  />{' '}
                  Famous Dish
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isTodaysSpecial}
                    onChange={(e) => setForm({ ...form, isTodaysSpecial: e.target.checked })}
                  />{' '}
                  Today&apos;s Special
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isPopular}
                    onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
                  />{' '}
                  Popular
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Dish' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFoods;
