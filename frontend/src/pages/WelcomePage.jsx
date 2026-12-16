import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Flame,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import logoSvg from '../assets/logo.svg';
import { fetchWelcomeData } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import '../styles/welcome.css';

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80';

const WelcomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({
    settings: null,
    famousDishes: [],
    offers: [],
    reviews: [],
  });

  useEffect(() => {
    fetchWelcomeData()
      .then((res) => setData(res))
      .catch(() => {});
  }, []);

  const settings = data.settings || {
    restaurantName: 'SpiceCraft Kitchen',
    tagline: 'Authentic Heritage Flavors & Craft Dining',
    description:
      'A warm neighborhood kitchen serving slow-cooked biryanis, smoky tandoori starters, comforting homestyle meals, and handcrafted desserts — freshly prepared to order for dine-in and takeaway.',
    address: '42 Heritage Spice Lane, Indiranagar, Bengaluru 560038',
    openingTime: '11:00 AM',
    closingTime: '11:00 PM',
    isOpen: true,
    bannerImage: DEFAULT_BANNER,
  };

  return (
    <div className="welcome-page">
      {/* Top Bar */}
      <header className="welcome-nav">
        <div className="welcome-nav-inner">
          <div className="brand-lockup">
            <img
              src={settings.logo || logoSvg}
              alt={settings.restaurantName}
              className="brand-logo-img"
            />
            <div>
              <div className="brand-title">{settings.restaurantName}</div>
              <span className="brand-sub">{settings.tagline}</span>
            </div>
          </div>

          <div className="welcome-nav-actions">
            {user?.role === 'USER' ? (
              <button className="btn-user-portal" onClick={() => navigate('/user/home')}>
                <User size={16} /> Go to Customer Menu
              </button>
            ) : (
              <Link to="/user/login" className="btn-user-portal" data-testid="nav-user-login">
                <User size={16} /> USER LOGIN
              </Link>
            )}

            {user?.role === 'ADMIN' ? (
              <button className="btn-admin-portal" onClick={() => navigate('/admin/dashboard')}>
                <ShieldCheck size={16} /> Go to Admin Dashboard
              </button>
            ) : (
              <Link to="/admin/login" className="btn-admin-portal" data-testid="nav-admin-login">
                <ShieldCheck size={16} /> ADMIN LOGIN
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="welcome-hero">
        <div className="hero-card">
          <div className="hero-content">
            <span className="hero-pill">
              <Sparkles size={14} />
              {settings.isOpen ? 'Kitchen Open Now' : 'Currently Closed'} • Pay Offline at Restaurant
            </span>

            <h1 className="hero-heading">
              Handcrafted Spices, Prepared Fresh for Every Table.
            </h1>

            <p className="hero-intro">{settings.description}</p>

            {/* TWO SEPARATE LOGIN BUTTONS */}
            <div className="hero-cta-group">
              <Link to="/user/login" className="hero-cta-user" data-testid="hero-user-login">
                <User size={18} /> USER LOGIN
              </Link>
              <Link to="/admin/login" className="hero-cta-admin" data-testid="hero-admin-login">
                <ShieldCheck size={18} /> ADMIN LOGIN
              </Link>
            </div>

            <div className="hero-meta-row">
              <span>
                <Clock size={15} /> {settings.openingTime} – {settings.closingTime}
              </span>
              <span>
                <MapPin size={15} /> {settings.address}
              </span>
            </div>
          </div>

          <div className="hero-media">
            <img
              src={settings.bannerImage || DEFAULT_BANNER}
              alt={`${settings.restaurantName} Dining Banner`}
            />
          </div>
        </div>
      </section>

      {/* Restaurant Highlights */}
      <section className="welcome-section">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">Why Guests Love Us</div>
            <h2 className="section-title">Restaurant Highlights</h2>
          </div>
        </div>

        <div className="highlights-grid">
          <div className="highlight-card">
            <div className="highlight-icon">
              <Flame size={22} />
            </div>
            <h3>Freshly Cooked to Order</h3>
            <p>Every biryani, curry, and tandoori platter is prepared fresh in our kitchen.</p>
          </div>
          <div className="highlight-card">
            <div className="highlight-icon">
              <UtensilsCrossed size={22} />
            </div>
            <h3>Dine-In Table Booking</h3>
            <p>Reserve an available table instantaneously when you place your dine-in order.</p>
          </div>
          <div className="highlight-card">
            <div className="highlight-icon">
              <Clock size={22} />
            </div>
            <h3>Live Order Tracking</h3>
            <p>Track your order from Accepted to Preparing to Ready for pickup or table service.</p>
          </div>
          <div className="highlight-card">
            <div className="highlight-icon">
              <ShieldCheck size={22} />
            </div>
            <h3>Simple Pay-at-Restaurant</h3>
            <p>No online card hassles — settle your bill conveniently at our restaurant counter.</p>
          </div>
        </div>
      </section>

      {/* Famous Dishes Preview */}
      <section className="welcome-section">
        <div className="section-header">
          <div>
            <div className="section-eyebrow">Chef Signatures</div>
            <h2 className="section-title">Famous Dishes Preview</h2>
          </div>
          <Link to="/user/login" className="btn btn-primary">
            Sign In to Order
          </Link>
        </div>

        <div className="dishes-grid">
          {data.famousDishes.map((dish) => (
            <div key={dish._id} className="preview-dish-card">
              <img
                src={
                  dish.image ||
                  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'
                }
                alt={dish.name}
                className="preview-dish-img"
              />
              <div className="preview-dish-body">
                <div className="preview-dish-top">
                  <div className="preview-dish-name">
                    <span className={dish.isVeg ? 'veg-dot' : 'nonveg-dot'} />
                    {dish.name}
                  </div>
                  <span className="preview-dish-price">₹{dish.price}</span>
                </div>
                <p className="preview-dish-desc">{dish.description}</p>
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <span className="badge badge-neutral">{dish.category}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
                    <Star size={13} fill="#F59E0B" color="#F59E0B" /> {dish.averageRating}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="welcome-footer">
        <div className="welcome-footer-inner">
          <div>
            <strong style={{ fontSize: '1.1rem', color: '#fff' }}>{settings.restaurantName}</strong>
            <p style={{ fontSize: '0.85rem', color: '#b8aea3', marginTop: 4 }}>{settings.address}</p>
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            <Link to="/user/login" className="btn btn-primary btn-sm">
              User Login
            </Link>
            <Link to="/admin/login" className="btn btn-secondary btn-sm">
              Admin Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default WelcomePage;
