const User = require('../models/User');
const Order = require('../models/Order');

const getCustomersAdmin = async (req, res, next) => {
  try {
    const [customers, orders] = await Promise.all([
      User.find({ role: 'USER' }).sort({ createdAt: -1 }),
      Order.find({}).select('user totalAmount status createdAt'),
    ]);

    const orderAgg = new Map();
    for (const o of orders) {
      const uid = o.user.toString();
      const prev = orderAgg.get(uid) || { totalOrders: 0, totalSpent: 0, lastOrderAt: null };
      prev.totalOrders += 1;
      if (o.status !== 'Cancelled') {
        prev.totalSpent += o.totalAmount;
      }
      if (!prev.lastOrderAt || o.createdAt > prev.lastOrderAt) {
        prev.lastOrderAt = o.createdAt;
      }
      orderAgg.set(uid, prev);
    }

    const enriched = customers.map((c) => {
      const stats = orderAgg.get(c._id.toString()) || {
        totalOrders: 0,
        totalSpent: 0,
        lastOrderAt: null,
      };
      return {
        _id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        address: c.address,
        createdAt: c.createdAt,
        ...stats,
      };
    });

    res.json({ customers: enriched });
  } catch (err) {
    next(err);
  }
};

const getCustomerOrdersAdmin = async (req, res, next) => {
  try {
    const customer = await User.findOne({ _id: req.params.id, role: 'USER' });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }
    const orders = await Order.find({ user: customer._id })
      .populate('table', 'tableNumber')
      .sort({ createdAt: -1 });

    res.json({ customer, orders });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCustomersAdmin,
  getCustomerOrdersAdmin,
};
