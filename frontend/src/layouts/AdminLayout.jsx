import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  Receipt,
  Settings,
  Table2,
  Tag,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import '../styles/admin.css';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/foods', label: 'Food Management', icon: Utensils },
  { to: '/admin/orders', label: 'Order Management', icon: ClipboardList },
  { to: '/admin/tables', label: 'Table Management', icon: Table2 },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/offers', label: 'Offers & Discounts', icon: Tag },
  { to: '/admin/reviews', label: 'Reviews & Ratings', icon: MessageSquareWarning },
  { to: '/admin/bills', label: 'Bill Management', icon: Receipt },
  { to: '/admin/settings', label: 'Restaurant Settings', icon: Settings },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { settings } = useRestaurant();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar no-print ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand">
          <div style={{ flex: 1 }}>
            <div className="admin-brand-title">{settings.restaurantName}</div>
            <span className="admin-brand-role">Admin Operations</span>
          </div>
          <button
            className="icon-btn admin-mobile-toggle"
            style={{ background: '#1e293b', color: '#fff', borderColor: '#334155' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-nav">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <button
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: '#fca5a5' }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="admin-main-area">
        <header className="admin-topbar no-print">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="icon-btn admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 700, color: '#334155' }}>
              Restaurant Control Center
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className={`badge ${settings.isOpen ? 'badge-success' : 'badge-danger'}`}>
              {settings.isOpen ? 'Restaurant Open' : 'Restaurant Closed'}
            </span>
            <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}>
              {user?.name || 'Admin'}
            </span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
