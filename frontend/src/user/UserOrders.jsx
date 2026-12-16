import React, { useEffect, useState } from 'react';
import { Receipt, RefreshCw, Star, XCircle } from 'lucide-react';
import { cancelMyOrder, fetchMyOrders, submitReview } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';
import OrderTracker from '../components/OrderTracker';
import BillModal from '../components/BillModal';

const UserOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBillOrder, setSelectedBillOrder] = useState(null);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const loadOrders = async () => {
    try {
      const data = await fetchMyOrders();
      setOrders(data.orders || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleCancel = async (orderId) => {
    try {
      await cancelMyOrder(orderId);
      showToast('Order cancelled.', 'info');
      loadOrders();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitReview({
        orderId: reviewOrder._id,
        foodId: reviewOrder.items[0]?.food,
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast('Review submitted! Thank you.', 'success');
      setReviewOrder(null);
      setReviewComment('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem' }}>My Orders & Live Tracking</h1>
          <p style={{ color: 'var(--brand-muted)', fontSize: '0.9rem' }}>
            Track preparation progress in real time, view bills, or cancel before cooking begins.
          </p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={loadOrders}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
          <h3>No orders placed yet</h3>
          <p style={{ color: 'var(--brand-muted)' }}>Your Dine-in and Takeaway orders will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((order) => {
            const canCancel = ['Order Placed', 'Accepted'].includes(order.status);
            return (
              <div key={order._id} className="panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong style={{ fontSize: '1.08rem' }}>{order.orderNumber}</strong>{' '}
                    <span className="badge badge-neutral" style={{ marginLeft: 6 }}>
                      {order.orderType}
                      {order.tableNumber ? ` • Table ${order.tableNumber}` : ''}
                    </span>
                    <div style={{ fontSize: '0.82rem', color: 'var(--brand-muted)', marginTop: 3 }}>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                  </div>
                </div>

                <OrderTracker status={order.status} />

                <div style={{ background: 'var(--brand-sand)', borderRadius: 12, padding: 12, marginTop: 10 }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '3px 0' }}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>₹{item.price * item.quantity}</strong>
                    </div>
                  ))}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px dashed var(--brand-border)',
                      marginTop: 8,
                      paddingTop: 8,
                      fontWeight: 800,
                    }}
                  >
                    <span>Total (Pay at Restaurant)</span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedBillOrder(order)}
                  >
                    <Receipt size={15} /> View Bill
                  </button>

                  {canCancel && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(order._id)}
                    >
                      <XCircle size={15} /> Cancel Order
                    </button>
                  )}

                  {order.status === 'Completed' && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setReviewOrder(order)}
                    >
                      <Star size={15} /> Rate Order
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedBillOrder && (
        <BillModal
          order={selectedBillOrder}
          bill={selectedBillOrder.bill}
          onClose={() => setSelectedBillOrder(null)}
        />
      )}

      {reviewOrder && (
        <div className="modal-backdrop" onClick={() => setReviewOrder(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Rate Order {reviewOrder.orderNumber}</h2>
            </div>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Rating (1-5)</label>
                <select
                  className="form-input"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Feedback</label>
                <textarea
                  className="form-input"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How was the food and service?"
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setReviewOrder(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserOrders;
