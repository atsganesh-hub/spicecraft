import React from 'react';

const STATUS_CLASS = {
  'Order Placed': 'badge-info',
  Accepted: 'badge-info',
  Preparing: 'badge-warning',
  Ready: 'badge-success',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
  Paid: 'badge-success',
  Unpaid: 'badge-warning',
  Available: 'badge-success',
  Reserved: 'badge-warning',
  Occupied: 'badge-danger',
};

const StatusBadge = ({ status }) => {
  const cls = STATUS_CLASS[status] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
};

export default StatusBadge;
