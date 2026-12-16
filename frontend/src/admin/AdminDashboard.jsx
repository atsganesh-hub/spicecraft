import React, { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw } from 'lucide-react';
import { fetchAdminReports } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';

const PIE_COLORS = ['#f59e0b', '#16a34a', '#dc2626'];

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await fetchAdminReports();
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading || !data) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading live dashboard metrics...</p>
      </div>
    );
  }

  const { summary, charts, recentOrders } = data;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Real-time restaurant orders, offline cash collections, and kitchen performance.
          </p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={load}>
          <RefreshCw size={15} /> Refresh Data
        </button>
      </div>

      {/* KPI Row 1: Financial & Today */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Today&apos;s Total Orders</div>
          <div className="kpi-value">{summary.todaysTotalOrders}</div>
          <div className="kpi-sub">Placed since midnight</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Today&apos;s Cash Collected</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>
            ₹{summary.todaysCashCollected}
          </div>
          <div className="kpi-sub">Offline counter settlements</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Today&apos;s Pending Payments</div>
          <div className="kpi-value" style={{ color: '#d97706' }}>
            ₹{summary.todaysPendingPayments}
          </div>
          <div className="kpi-sub">Unpaid active bills today</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monthly Income</div>
          <div className="kpi-value">₹{summary.monthlyIncome}</div>
          <div className="kpi-sub">Cash collected this month</div>
        </div>
      </div>

      {/* KPI Row 2: Overall Orders & Popular Dish */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{summary.totalOrders}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completed Orders</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>
            {summary.completedOrders}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Orders</div>
          <div className="kpi-value" style={{ color: '#2563eb' }}>
            {summary.pendingOrders}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Cancelled Orders</div>
          <div className="kpi-value" style={{ color: '#dc2626' }}>
            {summary.cancelledOrders}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Most Popular Dish</div>
          <div className="kpi-value" style={{ fontSize: '1.1rem', marginTop: 4 }}>
            {summary.mostPopularDish ? summary.mostPopularDish.name : 'No orders yet'}
          </div>
          <div className="kpi-sub">
            {summary.mostPopularDish
              ? `${summary.mostPopularDish.quantity} portions ordered`
              : 'Orders will populate this'}
          </div>
        </div>
      </div>

      {/* Recharts Analytics */}
      <div className="charts-grid">
        <div className="admin-card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
            7-Day Cash Revenue & Order Volume
          </h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <AreaChart data={charts.last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Cash Collected (₹)"
                  stroke="#d95d24"
                  fill="#fed7aa"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
            Order Status Distribution
          </h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={charts.orderStatusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={86}
                  label
                >
                  {charts.orderStatusBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Dishes Bar Chart */}
      {charts.topDishes.length > 0 && (
        <div className="admin-card" style={{ marginBottom: 22 }}>
          <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
            Top Ordered Dishes
          </h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={charts.topDishes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="quantity" name="Qty Ordered" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="admin-card">
        <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
          Recent Orders
        </h3>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Placed At</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                    No orders placed yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <strong>{o.orderNumber}</strong>
                    </td>
                    <td>{o.user?.name || 'Customer'}</td>
                    <td>
                      {o.orderType}
                      {o.tableNumber ? ` (${o.tableNumber})` : ''}
                    </td>
                    <td>₹{o.totalAmount}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td>
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                    <td>{new Date(o.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
