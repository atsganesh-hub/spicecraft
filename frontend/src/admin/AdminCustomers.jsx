import React, { useEffect, useState } from 'react';
import { Eye, X } from 'lucide-react';
import { fetchAdminCustomerOrders, fetchAdminCustomers } from '../services/adminService';
import StatusBadge from '../components/StatusBadge';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchAdminCustomers()
      .then((res) => setCustomers(res.customers || []))
      .finally(() => setLoading(false));
  }, []);

  const viewHistory = async (customer) => {
    const res = await fetchAdminCustomerOrders(customer._id);
    setSelected({ customer, orders: res.orders || [] });
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Customer Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Registered customer directory, contact info, total orders, and full order history.
          </p>
        </div>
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
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>{c.email}</td>
                    <td>{c.phone || '—'}</td>
                    <td>{c.address || '—'}</td>
                    <td>
                      <span className="badge badge-info">{c.totalOrders}</span>
                    </td>
                    <td>
                      <strong>₹{c.totalSpent}</strong>
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => viewHistory(c)}>
                        <Eye size={14} /> Order History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selected.customer.name} — Order History</h2>
              <button className="icon-btn" onClick={() => setSelected(null)}>
                <X size={18} />
              </button>
            </div>
            {selected.orders.length === 0 ? (
              <p style={{ color: '#64748b' }}>No orders placed by this customer yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {selected.orders.map((o) => (
                  <div
                    key={o._id}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      padding: 12,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <strong>{o.orderNumber}</strong> ({o.orderType})
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {new Date(o.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <strong>₹{o.totalAmount}</strong>
                      <div style={{ marginTop: 4 }}>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
