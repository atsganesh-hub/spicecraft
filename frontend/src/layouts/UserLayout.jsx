import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AlertCircle, Compass, Home, ShoppingBag, User } from 'lucide-react';
import ThreeDotMenu from '../components/ThreeDotMenu';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useRestaurant } from '../context/RestaurantContext';
import logoSvg from '../assets/logo.svg';
import '../styles/user.css';

const UserLayout = () => {
  const { user } = useAuth();
  const { totalCount } = useCart();
  const { settings } = useRestaurant();

  const initial = (user?.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="user-shell">
      {/* Top Bar: Left Three-Dot Menu + Brand | Right User Profile */}
      <header className="user-topbar no-print">
        <div className="user-topbar-inner">
          <div className="user-topbar-left">
            <ThreeDotMenu />
            <Link to="/user/home" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={settings.logo || logoSvg}
                alt={settings.restaurantName}
                style={{ width: 34, height: 34, borderRadius: 8 }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.02rem', lineHeight: 1.15 }}>
                  {settings.restaurantName}
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: settings.isOpen ? 'var(--veg-green)' : 'var(--nonveg-red)',
                  }}
                >
                  {settings.isOpen ? '● Open Now' : '● Closed'}
                </span>
              </div>
            </Link>
          </div>

          <Link to="/user/profile" className="user-profile-pill" title="User Profile">
            <span className="user-avatar-circle">{initial}</span>
            <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
            <User size={15} />
          </Link>
        </div>
      </header>

      <main className="user-main">
        {!settings.isOpen && (
          <div className="closed-alert-banner">
            <AlertCircle size={20} />
            <span>
              Restaurant is currently closed ({settings.openingTime} – {settings.closingTime}). You may browse the menu, but new orders cannot be placed right now.
            </span>
          </div>
        )}
        <Outlet />
      </main>

      {/* Bottom Navigation: Home, Explore, Cart */}
      <nav className="user-bottom-nav no-print" aria-label="Customer Navigation">
        <div className="user-bottom-nav-inner">
          <NavLink
            to="/user/home"
            className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}
          >
            <Home size={20} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/user/explore"
            className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}
          >
            <Compass size={20} />
            <span>Explore</span>
          </NavLink>

          <NavLink
            to="/user/cart"
            className={({ isActive }) => `bottom-nav-link ${isActive ? 'active' : ''}`}
          >
            <ShoppingBag size={20} />
            {totalCount > 0 && <span className="cart-badge-count">{totalCount}</span>}
            <span>Cart</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};

export default UserLayout;
