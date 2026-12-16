import React from 'react';
import { Check } from 'lucide-react';

const STEPS = ['Order Placed', 'Accepted', 'Preparing', 'Ready', 'Completed'];

const OrderTracker = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="badge badge-danger" style={{ marginTop: 10 }}>
        Order Cancelled
      </div>
    );
  }

  const currentIndex = STEPS.indexOf(status);

  return (
    <div className="tracker-steps">
      {STEPS.map((step, idx) => {
        const isDone = idx <= currentIndex;
        return (
          <div key={step} className={`tracker-step ${isDone ? 'done' : ''}`}>
            <div className="tracker-dot">{isDone ? <Check size={13} /> : idx + 1}</div>
            <span>{step}</span>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTracker;
