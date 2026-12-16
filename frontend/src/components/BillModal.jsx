import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

const BillModal = ({ order, bill, onClose }) => {
  const { settings } = useRestaurant();

  if (!order) return null;

  const billNo = bill?.billNumber || `BILL-${order.orderNumber}`;
  const paymentStatus = bill?.status || order.paymentStatus || 'Unpaid';

  const handleDownload = () => {
    const lines = [
      `========================================`,
      `        ${settings.restaurantName}`,
      `   ${settings.address}`,
      `   Phone: ${settings.phone}`,
      `========================================`,
      `Bill No: ${billNo}`,
      `Order No: ${order.orderNumber}`,
      `Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Type: ${order.orderType}${order.tableNumber ? ` (Table ${order.tableNumber})` : ''}`,
      `Payment: ${paymentStatus} (Pay at Restaurant)`,
      `----------------------------------------`,
      ...order.items.map(
        (i) => `${i.name} x${i.quantity}  -  Rs.${i.price * i.quantity}`
      ),
      `----------------------------------------`,
      `Subtotal:        Rs.${order.subtotal}`,
      `Discount:       -Rs.${order.discountAmount || 0}`,
      `Tax:             Rs.${order.taxAmount || 0}`,
      `TOTAL AMOUNT:    Rs.${order.totalAmount}`,
      `========================================`,
      `Thank you for dining with ${settings.restaurantName}!`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${billNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header no-print">
          <h2>Restaurant Bill / Invoice</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div id="printable-bill" style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '1.3rem' }}>{settings.restaurantName}</h3>
            <p style={{ fontSize: '0.82rem', color: '#64748b' }}>{settings.address}</p>
            <p style={{ fontSize: '0.82rem', color: '#64748b' }}>Tel: {settings.phone}</p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 8,
              fontSize: '0.85rem',
              borderTop: '1px dashed #cbd5e1',
              borderBottom: '1px dashed #cbd5e1',
              padding: '10px 0',
              marginBottom: 14,
            }}
          >
            <div>
              <strong>Bill No:</strong> {billNo}
            </div>
            <div>
              <strong>Order No:</strong> {order.orderNumber}
            </div>
            <div>
              <strong>Order Type:</strong> {order.orderType}
              {order.tableNumber ? ` (${order.tableNumber})` : ''}
            </div>
            <div>
              <strong>Payment:</strong>{' '}
              <span className={`badge ${paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                {paymentStatus}
              </span>
            </div>
            <div>
              <strong>Customer:</strong> {order.user?.name || 'Customer'}
            </div>
            <div>
              <strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}
            </div>
          </div>

          <table className="data-table" style={{ marginBottom: 14 }}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price}</td>
                  <td>₹{item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', fontSize: '0.9rem' }}>
            <div>Subtotal: ₹{order.subtotal}</div>
            {order.discountAmount > 0 && (
              <div style={{ color: 'var(--veg-green)' }}>
                Discount ({order.offerCode}): -₹{order.discountAmount}
              </div>
            )}
            <div>Taxes: ₹{order.taxAmount}</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: 4 }}>
              Grand Total: ₹{order.totalAmount}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              Payment Mode: Offline — Pay at Restaurant Counter
            </div>
          </div>
        </div>

        <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button className="btn btn-secondary" onClick={handleDownload}>
            <Download size={16} /> Download Bill
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={16} /> Print Bill
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillModal;
