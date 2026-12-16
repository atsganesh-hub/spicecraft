const Order = require('../models/Order');
const Payment = require('../models/Payment');
const { placeCustomerOrder } = require('../services/orderService');
const { releaseTableForOrder, occupyTableForOrder } = require('../services/tableService');

const createOrder = async (req, res, next) => {
  try {
    const { items, orderType, tableId, offerCode, specialInstructions } = req.body;
    const result = await placeCustomerOrder({
      userId: req.user._id,
      items,
      orderType,
      tableId,
      offerCode,
      specialInstructions,
    });

    res.status(201).json({
      message: 'Order placed successfully! Pay at the restaurant counter.',
      order: result.order,
      payment: result.payment,
      table: result.table,
    });
  } catch (err) {
    if (err.statusCode) {
      return res.status(err.statusCode).json({ message: err.message });
    }
    next(err);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('table', 'tableNumber location status')
      .sort({ createdAt: -1 });

    const payments = await Payment.find({ user: req.user._id });
    const payMap = new Map(payments.map((p) => [p.order.toString(), p]));

    const enriched = orders.map((o) => ({
      ...o.toObject(),
      bill: payMap.get(o._id.toString()) || null,
    }));

    res.json({ orders: enriched });
  } catch (err) {
    next(err);
  }
};

const getMyOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate(
      'table',
      'tableNumber location status'
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    const payment = await Payment.findOne({ order: order._id });
    res.json({ order, bill: payment });
  } catch (err) {
    next(err);
  }
};

const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (!['Order Placed', 'Accepted'].includes(order.status)) {
      return res.status(400).json({
        message: `Cannot cancel order because it is already "${order.status}".`,
      });
    }

    order.status = 'Cancelled';
    order.statusHistory.push({
      status: 'Cancelled',
      timestamp: new Date(),
      note: 'Cancelled by customer before preparation started.',
    });
    await order.save();

    if (order.orderType === 'Dine-in' && order.table) {
      await releaseTableForOrder(order._id);
    }

    res.json({ message: 'Order cancelled successfully.', order });
  } catch (err) {
    next(err);
  }
};

// Admin Order Management
const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { orderType, status, date, search } = req.query;
    const filter = {};

    if (orderType && orderType !== 'All') filter.orderType = orderType;
    if (status && status !== 'All') filter.status = status;

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.createdAt = { $gte: start, $lte: end };
    }

    let orders = await Order.find(filter)
      .populate('user', 'name email phone address')
      .populate('table', 'tableNumber location status')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          (o.user?.name || '').toLowerCase().includes(q) ||
          (o.user?.email || '').toLowerCase().includes(q)
      );
    }

    const payments = await Payment.find({});
    const payMap = new Map(payments.map((p) => [p.order.toString(), p]));

    const enriched = orders.map((o) => ({
      ...o.toObject(),
      bill: payMap.get(o._id.toString()) || null,
    }));

    res.json({ orders: enriched });
  } catch (err) {
    next(err);
  }
};

const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const validStatuses = ['Order Placed', 'Accepted', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status} by Admin`,
    });
    await order.save();

    if (order.orderType === 'Dine-in' && order.table) {
      if (['Accepted', 'Preparing', 'Ready'].includes(status)) {
        await occupyTableForOrder(order._id);
      } else if (status === 'Cancelled') {
        await releaseTableForOrder(order._id);
      }
    }

    const populated = await Order.findById(order._id)
      .populate('user', 'name email phone')
      .populate('table', 'tableNumber location status');

    res.json({ message: `Order updated to ${status}.`, order: populated });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
};
