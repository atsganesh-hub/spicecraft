import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Star, Trash2 } from 'lucide-react';
import {
  deleteAdminReview,
  fetchAdminReviews,
  moderateAdminReview,
} from '../services/adminService';
import { useToast } from '../components/Toast';

const AdminReviews = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);

  const load = async () => {
    const res = await fetchAdminReviews();
    setReviews(res.reviews || []);
    setAvgRating(res.averageRestaurantRating || 0);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleModeration = async (review) => {
    const res = await moderateAdminReview(review._id, {
      isAppropriate: !review.isAppropriate,
    });
    showToast(res.message, 'info');
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this review?')) return;
    await deleteAdminReview(id);
    showToast('Review deleted.', 'info');
    load();
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Reviews & Ratings</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Monitor restaurant & dish ratings and hide or remove inappropriate feedback.
          </p>
        </div>
        <div className="admin-card" style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Star size={19} fill="#F59E0B" color="#F59E0B" />
          <strong>Restaurant Rating: {avgRating} / 5.0</strong>
        </div>
      </div>

      <div className="admin-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Dish / Scope</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r._id}>
                  <td>
                    <strong>{r.user?.name || 'Guest'}</strong>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{r.user?.email}</div>
                  </td>
                  <td>{r.food?.name || 'Overall Restaurant'}</td>
                  <td>
                    <strong style={{ color: '#d97706' }}>★ {r.rating}</strong>
                  </td>
                  <td style={{ maxWidth: 320 }}>{r.comment}</td>
                  <td>
                    <span className={`badge ${r.isAppropriate ? 'badge-success' : 'badge-danger'}`}>
                      {r.isAppropriate ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleModeration(r)}
                      >
                        {r.isAppropriate ? <EyeOff size={14} /> : <Eye size={14} />}
                        {r.isAppropriate ? 'Hide' : 'Approve'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(r._id)}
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
      </div>
    </div>
  );
};

export default AdminReviews;
