import React, { useEffect, useState } from 'react';
import {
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
import { Download } from 'lucide-react';
import { exportAdminReportsCsv, fetchAdminReports } from '../services/adminService';

const COLORS = ['#1b7f4b', '#c6362f', '#d95d24', '#0f172a'];

const AdminReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminReports()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async () => {
    const blob = await exportAdminReportsCsv();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spicecraft-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  const { summary, charts } = data;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Cash collected revenue breakdowns, dish performance, and exportable order reports.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleExport}>
          <Download size={16} /> Export CSV Report
        </button>
      </div>

      {/* Revenue Metrics */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Daily Revenue</div>
          <div className="kpi-value">₹{summary.dailyRevenue}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Weekly Revenue</div>
          <div className="kpi-value">₹{summary.weeklyRevenue}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Monthly Revenue</div>
          <div className="kpi-value">₹{summary.monthlyIncome}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Yearly Revenue</div>
          <div className="kpi-value">₹{summary.yearlyRevenue}</div>
        </div>
      </div>

      {/* Order & Dish Insights */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{summary.totalOrders}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Cash Collected</div>
          <div className="kpi-value" style={{ color: '#16a34a' }}>
            ₹{summary.totalCashCollected}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Most Ordered Food</div>
          <div className="kpi-value" style={{ fontSize: '1.05rem' }}>
            {summary.mostPopularDish ? summary.mostPopularDish.name : 'N/A'}
          </div>
          <div className="kpi-sub">
            {summary.mostPopularDish ? `${summary.mostPopularDish.quantity} sold` : ''}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Least Ordered Food</div>
          <div className="kpi-value" style={{ fontSize: '1.05rem' }}>
            {summary.leastOrderedDish ? summary.leastOrderedDish.name : 'N/A'}
          </div>
          <div className="kpi-sub">
            {summary.leastOrderedDish ? `${summary.leastOrderedDish.quantity} sold` : ''}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="admin-card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
            Veg vs Non-Veg Orders (Items & Revenue)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={charts.vegNonVegBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="items" name="Portions Ordered" fill="#1b7f4b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="revenue" name="Gross Item Value (₹)" fill="#d95d24" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card">
          <h3 style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: '1.05rem', marginBottom: 14 }}>
            Takeaway vs Dine-in Orders
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={charts.orderTypeBreakdown}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={84}
                  label
                >
                  {charts.orderTypeBreakdown.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[(idx + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
