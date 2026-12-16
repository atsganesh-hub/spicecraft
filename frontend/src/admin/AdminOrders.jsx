import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, X } from 'lucide-react';
import {
  fetchAdminOrders,
  markAdminBillPaid,
  updateAdminOrderStatus,
} from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';

const ORDER_STATUSES = ['Order Placed', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const AdminOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [orderType, setOrderType] = useState('All');
  const [status, setStatus] = useState('All');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const params = {};
      if (orderType !== 'All') params.orderType = orderType;
      if (status !== 'All') params.status = status;
      if (date) params.date = date;
      if (search.trim()) params.search = search.trim();
      const res = await fetchAdminOrders(params);
      setOrders(res.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [orderType, status, date]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateAdminOrderStatus(orderId, { status: newStatus });
      showToast(`Order marked as ${newStatus}.`, 'success');
      loadOrders();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMarkPaid = async (billId, amount) => {
    try {
      await markAdminBillPaid(billId, { cashCollected: amount });
      showToast('Offline cash payment recorded as Paid.', 'success');
      loadOrders();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Manage Takeaway & Dine-in orders, kitchen status updates, and offline payment confirmation.
          </p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={loadOrders}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="admin-card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['All', 'Takeaway', 'Dine-in'].map((t) => (
              <button
                key={t}
                className={`filter-chip ${orderType === t ? 'active' : ''}`}
                onClick={() => setOrderType(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            className="form-input"
            style={{ width: 'auto', minWidth: 165 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="form-input"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />

          <input
            type="text"
            className="form-input"
            style={{ flex: 1, minWidth: 190 }}
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadOrders()}
          />

          <button className="btn btn-dark btn-sm" onClick={loadOrders}>
            Apply
          </button>
        </div>
      </div>

      <div className="admin-card">
        {loading ? (
          <div className="loading-screen">
            <div className="spinner" />
          </div>
        ) : orders.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
            No matching orders found.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order & Time</th>
                  <th>Customer</th>
                  <th>Type / Table</th>
                  <th>Ordered Items</th>
                  <th>Total Bill</th>
                  <th>Order Status</th>
                  <th>Offline Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </td>
                    <td>
                      <strong>{order.user?.name || 'Customer'}</strong>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        {order.user?.phone || order.user?.email}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{order.orderType}</span>
                      {order.tableNumber && (
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, marginTop: 4 }}>
                          Table {order.tableNumber}
                        </div>
                      )}
                    </td>
                    <td>
                      {order.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.82rem' }}>
                          {i.name} × {i.quantity}
                        </div>
                      ))}
                    </td>
                    <td>
                      <strong>₹{order.totalAmount}</strong>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <StatusBadge status={order.status} />
                        <select
                          className="form-input"
                          style={{ padding: '5px 8px', fontSize: '0.8rem' }}
                          value={order.status}
                          onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        {order.status === 'Order Placed' && (
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleStatusUpdate(order._id, 'Accepted')}
                            >
                              <Check size={13} /> Accept
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleStatusUpdate(order._id, 'Cancelled')}
                            >
                              <X size={13} /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={order.paymentStatus} />
                      {order.paymentStatus === 'Unpaid' && order.bill && order.status !== 'Cancelled' && (
                        <button
                          className="btn btn-primary btn-sm"
                          style={{ marginTop: 6, display: 'block' }}
                          onClick={() => handleMarkPaid(order.bill._id, order.totalAmount)}
                        >
                          Mark Cash Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
