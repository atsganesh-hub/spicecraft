import React, { useEffect, useState } from 'react';
import { CheckCircle2, Receipt, RotateCcw } from 'lucide-react';
import {
  fetchAdminBills,
  markAdminBillPaid,
  markAdminBillUnpaid,
} from '../services/adminService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../components/Toast';
import StatusBadge from '../components/StatusBadge';
import BillModal from '../components/BillModal';

const AdminBills = () => {
  const { showToast } = useToast();
  const [bills, setBills] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [cashInputs, setCashInputs] = useState({});
  const [modalBill, setModalBill] = useState(null);

  const loadBills = async () => {
    const params = filterStatus !== 'All' ? { status: filterStatus } : {};
    const res = await fetchAdminBills(params);
    setBills(res.bills || []);
  };

  useEffect(() => {
    loadBills();
  }, [filterStatus]);

  const handleMarkPaid = async (bill) => {
    const raw = cashInputs[bill._id];
    const cashCollected = raw !== undefined && raw !== '' ? Number(raw) : bill.amount;
    try {
      await markAdminBillPaid(bill._id, { cashCollected });
      showToast(`Bill ${bill.billNumber} marked Paid (₹${cashCollected} cash collected).`, 'success');
      loadBills();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMarkUnpaid = async (bill) => {
    try {
      await markAdminBillUnpaid(bill._id);
      showToast(`Bill ${bill.billNumber} marked Unpaid.`, 'info');
      loadBills();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Bill & Offline Payment Management</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Generate, print, download bills, and record offline cash collected at the restaurant counter.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {['All', 'Paid', 'Unpaid'].map((st) => (
            <button
              key={st}
              className={`filter-chip ${filterStatus === st ? 'active' : ''}`}
              onClick={() => setFilterStatus(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Order #</th>
                <th>Customer</th>
                <th>Bill Amount</th>
                <th>Cash Collected</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#64748b' }}>
                    No bills found.
                  </td>
                </tr>
              ) : (
                bills.map((bill) => (
                  <tr key={bill._id}>
                    <td>
                      <strong>{bill.billNumber}</strong>
                    </td>
                    <td>
                      {bill.order?.orderNumber || '—'}
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                        {bill.order?.orderType}
                      </div>
                    </td>
                    <td>{bill.user?.name || 'Customer'}</td>
                    <td>
                      <strong>₹{bill.amount}</strong>
                    </td>
                    <td>
                      {bill.status === 'Paid' ? (
                        <strong style={{ color: '#16a34a' }}>₹{bill.cashCollected}</strong>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          className="form-input"
                          style={{ width: 110, padding: '6px 8px' }}
                          placeholder={String(bill.amount)}
                          value={cashInputs[bill._id] ?? ''}
                          onChange={(e) =>
                            setCashInputs((prev) => ({ ...prev, [bill._id]: e.target.value }))
                          }
                        />
                      )}
                    </td>
                    <td>
                      <StatusBadge status={bill.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setModalBill(bill)}
                        >
                          <Receipt size={14} /> View / Print
                        </button>
                        {bill.status === 'Unpaid' ? (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleMarkPaid(bill)}
                          >
                            <CheckCircle2 size={14} /> Mark Paid
                          </button>
                        ) : (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleMarkUnpaid(bill)}
                          >
                            <RotateCcw size={14} /> Mark Unpaid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalBill && modalBill.order && (
        <BillModal
          order={{ ...modalBill.order, user: modalBill.user }}
          bill={modalBill}
          onClose={() => setModalBill(null)}
        />
      )}
    </div>
  );
};

export default AdminBills;
