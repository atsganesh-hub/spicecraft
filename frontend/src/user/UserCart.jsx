import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Store, Trash2, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useRestaurant } from '../context/RestaurantContext';
import { fetchPublicOffers, fetchPublicTables, placeOrder } from '../services/userService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';

const FALLBACK_FOOD_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';

const UserCart = () => {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { settings, refreshSettings } = useRestaurant();
  const { showToast } = useToast();

  const [orderType, setOrderType] = useState('Takeaway');
  const [tablesData, setTablesData] = useState({
    tables: [],
    summary: { total: 0, available: 0, occupied: 0, reserved: 0 },
  });
  const [selectedTableId, setSelectedTableId] = useState('');
  const [offers, setOffers] = useState([]);
  const [offerCode, setOfferCode] = useState('');
  const [appliedOffer, setAppliedOffer] = useState(null);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [placing, setPlacing] = useState(false);

  const loadTablesAndOffers = async () => {
    try {
      const [tRes, oRes] = await Promise.all([fetchPublicTables(), fetchPublicOffers()]);
      setTablesData(tRes);
      setOffers(oRes.offers || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refreshSettings();
    loadTablesAndOffers();
  }, [refreshSettings]);

  const handleApplyOffer = () => {
    const code = offerCode.trim().toUpperCase();
    if (!code) {
      setAppliedOffer(null);
      return;
    }
    const found = offers.find((o) => o.code === code);
    if (!found) {
      showToast('Invalid or expired offer code.', 'error');
      return;
    }
    if (subtotal < found.minOrderAmount) {
      showToast(`Offer ${found.code} requires minimum order ₹${found.minOrderAmount}.`, 'error');
      return;
    }
    setAppliedOffer(found);
    showToast(`Applied ${found.code} (${found.discountPercentage}% off)!`, 'success');
  };

  const discountAmount = appliedOffer
    ? Math.round((subtotal * appliedOffer.discountPercentage) / 100)
    : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxPct = settings.taxPercentage ?? 5;
  const taxAmount = Math.round((taxable * taxPct) / 100);
  const totalAmount = taxable + taxAmount;

  const handlePlaceOrder = async () => {
    if (!settings.isOpen) {
      showToast('Restaurant is currently closed. Orders cannot be placed.', 'error');
      return;
    }
    if (items.length === 0) return;

    if (orderType === 'Dine-in' && !selectedTableId) {
      showToast('Please select an available table for Dine-in.', 'error');
      return;
    }

    setPlacing(true);
    try {
      const payload = {
        items: items.map((i) => ({ foodId: i._id, quantity: i.quantity })),
        orderType,
        tableId: orderType === 'Dine-in' ? selectedTableId : null,
        offerCode: appliedOffer ? appliedOffer.code : '',
        specialInstructions,
      };
      const res = await placeOrder(payload);
      clearCart();
      showToast(res.message, 'success');
      navigate('/user/orders');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      if (orderType === 'Dine-in') {
        loadTablesAndOffers();
      }
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
        <ShoppingBag size={42} color="var(--brand-primary)" style={{ margin: '0 auto 12px' }} />
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--brand-muted)', margin: '8px 0 20px' }}>
          Explore our menu to add freshly cooked dishes to your cart.
        </p>
        <Link to="/user/explore" className="btn btn-primary">
          Explore Menu
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.8rem', marginBottom: 18 }}>Your Cart & Checkout</h1>

      <div className="cart-layout">
        {/* Left: Selected Items */}
        <div className="panel-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Selected Dishes ({items.length})</h2>
          {items.map((item) => (
            <div key={item._id} className="cart-item-row">
              <img
                src={item.image || FALLBACK_FOOD_IMG}
                alt={item.name}
                className="cart-item-thumb"
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={item.isVeg ? 'veg-dot' : 'nonveg-dot'} />
                  <strong>{item.name}</strong>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--brand-muted)' }}>
                  ₹{item.price} each
                </p>
              </div>

              <div className="qty-stepper">
                <button onClick={() => updateQuantity(item._id, -1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, 1)}>+</button>
              </div>

              <strong style={{ minWidth: 64, textAlign: 'right' }}>
                ₹{item.price * item.quantity}
              </strong>

              <button
                className="icon-btn"
                onClick={() => removeFromCart(item._id)}
                title="Remove item"
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 size={16} color="#dc2626" />
              </button>
            </div>
          ))}
        </div>

        {/* Right: Order Type, Table Selection & Offline Payment Summary */}
        <div className="panel-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Order Details</h2>

          <div className="order-type-tabs">
            <button
              type="button"
              className={`order-type-btn ${orderType === 'Takeaway' ? 'active' : ''}`}
              onClick={() => {
                setOrderType('Takeaway');
                setSelectedTableId('');
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Store size={16} /> Takeaway
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--brand-muted)' }}>
                Collect from counter • Pay at restaurant
              </span>
            </button>

            <button
              type="button"
              className={`order-type-btn ${orderType === 'Dine-in' ? 'active' : ''}`}
              onClick={() => {
                setOrderType('Dine-in');
                loadTablesAndOffers();
              }}
            >
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <UtensilsCrossed size={16} /> Dine-in
              </strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--brand-muted)' }}>
                Reserve a table • Pay at restaurant
              </span>
            </button>
          </div>

          {orderType === 'Dine-in' && (
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  fontSize: '0.82rem',
                  background: 'var(--brand-sand)',
                  padding: '10px 12px',
                  borderRadius: 10,
                }}
              >
                <span>Total: <strong>{tablesData.summary.total}</strong></span>
                <span style={{ color: 'var(--veg-green)' }}>
                  Available: <strong>{tablesData.summary.available}</strong>
                </span>
                <span style={{ color: 'var(--nonveg-red)' }}>
                  Occupied: <strong>{tablesData.summary.occupied}</strong>
                </span>
                <span style={{ color: '#92400e' }}>
                  Reserved: <strong>{tablesData.summary.reserved}</strong>
                </span>
              </div>

              <div className="table-grid-selector">
                {tablesData.tables.map((t) => {
                  const isAvail = t.status === 'Available';
                  const isSel = selectedTableId === t._id;
                  return (
                    <button
                      key={t._id}
                      type="button"
                      disabled={!isAvail}
                      onClick={() => setSelectedTableId(t._id)}
                      className={`table-tile ${isAvail ? 'available' : 'unavailable'} ${
                        isSel ? 'selected' : ''
                      }`}
                    >
                      <strong style={{ display: 'block', fontSize: '0.95rem' }}>
                        {t.tableNumber}
                      </strong>
                      <span style={{ fontSize: '0.74rem', color: 'var(--brand-muted)', display: 'block' }}>
                        {t.capacity} Seats
                      </span>
                      <span
                        className={`badge ${
                          isAvail ? 'badge-success' : t.status === 'Reserved' ? 'badge-warning' : 'badge-danger'
                        }`}
                        style={{ marginTop: 4 }}
                      >
                        {t.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Offer Code */}
          <div className="form-group">
            <label className="form-label">Promo / Offer Code</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. WELCOME15"
                value={offerCode}
                onChange={(e) => setOfferCode(e.target.value)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleApplyOffer}>
                Apply
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cooking / Preparation Notes (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Less spicy, extra mint chutney"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
            />
          </div>

          {/* Totals */}
          <div style={{ borderTop: '1px solid var(--brand-border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {discountAmount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--veg-green)' }}>
                <span>Discount ({appliedOffer.code})</span>
                <span>-₹{discountAmount}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--brand-muted)' }}>
              <span>Restaurant Tax ({taxPct}%)</span>
              <span>₹{taxAmount}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.15rem',
                fontWeight: 800,
                borderTop: '1px dashed var(--brand-border)',
                paddingTop: 8,
              }}
            >
              <span>Total Payable</span>
              <span>₹{totalAmount}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--brand-muted)' }}>
              Offline Payment Only: Pay ₹{totalAmount} at the restaurant counter.
            </p>
          </div>

          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px 18px', marginTop: 16 }}
            disabled={!settings.isOpen || placing}
            onClick={handlePlaceOrder}
          >
            {!settings.isOpen
              ? 'Restaurant Closed — Ordering Paused'
              : placing
              ? 'Confirming Order...'
              : `Confirm ${orderType} Order • ₹${totalAmount}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserCart;
