const Payment = require('../models/Payment');
const Order = require('../models/Order');

const getBillsAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['Paid', 'Unpaid'].includes(status)) {
      filter.status = status;
    }

    const bills = await Payment.find(filter)
      .populate({
        path: 'order',
        select: 'orderNumber orderType tableNumber items subtotal discountAmount taxAmount totalAmount status createdAt',
      })
      .populate('user', 'name email phone')
      .populate('recordedBy', 'name')
      .sort({ createdAt: -1 });

    res.json({ bills });
  } catch (err) {
    next(err);
  }
};

const markBillPaid = async (req, res, next) => {
  try {
    const { cashCollected, notes } = req.body;
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Bill record not found.' });
    }

    const collected =
      cashCollected !== undefined && cashCollected !== ''
        ? Number(cashCollected)
        : payment.amount;

    if (Number.isNaN(collected) || collected < 0) {
      return res.status(400).json({ message: 'Cash collected must be a valid non-negative number.' });
    }

    payment.status = 'Paid';
    payment.cashCollected = collected;
    payment.paidAt = new Date();
    payment.recordedBy = req.user._id;
    if (notes !== undefined) payment.notes = notes;
    await payment.save();

    await Order.findByIdAndUpdate(payment.order, { $set: { paymentStatus: 'Paid' } });

    const populated = await Payment.findById(payment._id)
      .populate('order')
      .populate('user', 'name email phone');

    res.json({ message: 'Payment marked as Paid (Cash Collected).', bill: populated });
  } catch (err) {
    next(err);
  }
};

const markBillUnpaid = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Bill record not found.' });
    }

    payment.status = 'Unpaid';
    payment.cashCollected = 0;
    payment.paidAt = null;
    payment.recordedBy = null;
    await payment.save();

    await Order.findByIdAndUpdate(payment.order, { $set: { paymentStatus: 'Unpaid' } });

    const populated = await Payment.findById(payment._id)
      .populate('order')
      .populate('user', 'name email phone');

    res.json({ message: 'Payment marked as Unpaid.', bill: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBillsAdmin,
  markBillPaid,
  markBillUnpaid,
};
