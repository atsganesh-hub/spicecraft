import React, { useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  Info,
  MapPin,
  MessageSquare,
  MoreVertical,
  Phone,
  Star,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { fetchPublicReviews, submitReview } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { useToast } from './Toast';

const ThreeDotMenu = () => {
  const { settings } = useRestaurant();
  const { showToast } = useToast();
  const [openMenu, setOpenMenu] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(4.8);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const openSection = async (section) => {
    setOpenMenu(false);
    setActiveModal(section);
    if (section === 'reviews') {
      try {
        const data = await fetchPublicReviews();
        setReviews(data.reviews || []);
        setAvgRating(data.averageRating || 4.8);
      } catch {
        // ignore
      }
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    setSubmitting(true);
    try {
      await submitReview({ rating: ratingInput, comment: commentInput });
      showToast('Review submitted! Thank you for your feedback.', 'success');
      setCommentInput('');
      const data = await fetchPublicReviews();
      setReviews(data.reviews || []);
      setAvgRating(data.averageRating || 4.8);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={menuRef} style={{ position: 'relative' }}>
      <button
        className="icon-btn"
        onClick={() => setOpenMenu((prev) => !prev)}
        aria-label="Open menu"
        title="More Options"
      >
        <MoreVertical size={20} />
      </button>

      {openMenu && (
        <div className="three-dot-dropdown">
          <button className="three-dot-item" onClick={() => openSection('about')}>
            <Info size={16} /> About Restaurant
          </button>
          <button className="three-dot-item" onClick={() => openSection('contact')}>
            <Phone size={16} /> Contact Us
          </button>
          <button className="three-dot-item" onClick={() => openSection('map')}>
            <MapPin size={16} /> Google Maps Location
          </button>
          <button className="three-dot-item" onClick={() => openSection('reviews')}>
            <MessageSquare size={16} /> Customer Reviews
          </button>
          <button className="three-dot-item" onClick={() => openSection('help')}>
            <HelpCircle size={16} /> Help & Support
          </button>
        </div>
      )}

      {activeModal && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.35rem' }}>
                {activeModal === 'about' && `About ${settings.restaurantName}`}
                {activeModal === 'contact' && 'Contact Us'}
                {activeModal === 'map' && 'Restaurant Location'}
                {activeModal === 'reviews' && 'Customer Reviews'}
                {activeModal === 'help' && 'Help & Support'}
              </h2>
              <button className="icon-btn" onClick={() => setActiveModal(null)}>
                <X size={18} />
              </button>
            </div>

            {activeModal === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p style={{ color: 'var(--brand-muted)' }}>{settings.description}</p>
                <div style={{ background: 'var(--brand-sand)', padding: 14, borderRadius: 12 }}>
                  <p>
                    <strong>Hours:</strong> {settings.openingTime} – {settings.closingTime}
                  </p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <span className={`badge ${settings.isOpen ? 'badge-success' : 'badge-danger'}`}>
                      {settings.isOpen ? 'Open Now' : 'Currently Closed'}
                    </span>
                  </p>
                  <p>
                    <strong>Payment Policy:</strong> Offline Payment at Restaurant Counter (Dine-in & Takeaway)
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <p>
                  <strong>Phone:</strong> {settings.phone}
                </p>
                <p>
                  <strong>Email:</strong> {settings.email}
                </p>
                <p>
                  <strong>Address:</strong> {settings.address}
                </p>
                <p>
                  <strong>Serving Hours:</strong> {settings.openingTime} – {settings.closingTime}
                </p>
              </div>
            )}

            {activeModal === 'map' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p>
                  <strong>Visit us at:</strong> {settings.address}
                </p>
                <iframe
                  title="Restaurant Map"
                  width="100%"
                  height="250"
                  style={{ border: 0, borderRadius: 12 }}
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    settings.address || 'Indiranagar, Bengaluru'
                  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                />
                <a
                  href={settings.mapLink || 'https://maps.google.com'}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <MapPin size={16} /> Open in Google Maps
                </a>
              </div>
            )}

            {activeModal === 'reviews' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Star size={22} fill="#F59E0B" color="#F59E0B" />
                  <strong style={{ fontSize: '1.2rem' }}>{avgRating} / 5.0</strong>
                  <span style={{ color: 'var(--brand-muted)' }}>({reviews.length} reviews)</span>
                </div>

                <form onSubmit={handleReviewSubmit} style={{ background: 'var(--brand-sand)', padding: 14, borderRadius: 12 }}>
                  <p style={{ fontWeight: 700, marginBottom: 8 }}>Leave a Restaurant Review</p>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rating:</label>
                    <select
                      className="form-input"
                      style={{ width: 'auto', padding: '6px 10px' }}
                      value={ratingInput}
                      onChange={(e) => setRatingInput(Number(e.target.value))}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} Star{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    className="form-input"
                    rows={2}
                    placeholder="Share your dining or takeaway experience..."
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    required
                  />
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: 8 }}
                    disabled={submitting}
                  >
                    {submitting ? 'Posting...' : 'Submit Review'}
                  </button>
                </form>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 260, overflowY: 'auto' }}>
                  {reviews.map((r) => (
                    <div key={r._id} style={{ borderBottom: '1px solid var(--brand-border)', paddingBottom: 10 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{r.user?.name || 'Guest'}</strong>
                        <span style={{ color: '#D97706', fontWeight: 700 }}>★ {r.rating}</span>
                      </div>
                      {r.food?.name && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--brand-primary)' }}>
                          Dish: {r.food.name}
                        </span>
                      )}
                      <p style={{ fontSize: '0.88rem', color: 'var(--brand-muted)', marginTop: 4 }}>
                        {r.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeModal === 'help' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem' }}>
                <p>
                  <strong>How do I pay?</strong> All orders are paid offline at the restaurant counter when you pick up your Takeaway or finish Dine-in.
                </p>
                <p>
                  <strong>Can I cancel an order?</strong> Yes, from <em>My Orders</em> before the kitchen starts preparing it.
                </p>
                <p>
                  <strong>Need immediate help?</strong> Call us directly at <strong>{settings.phone}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeDotMenu;
