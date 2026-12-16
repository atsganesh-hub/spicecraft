const mongoose = require('mongoose');
const Food = require('../models/Food');
const Order = require('../models/Order');
const Offer = require('../models/Offer');
const Payment = require('../models/Payment');
const Table = require('../models/Table');
const RestaurantSettings = require('../models/RestaurantSettings');
const { reserveTableAtomic, releaseTableForOrder } = require('./tableService');

const generateCode = (prefix) => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString().slice(-4);
  return `${prefix}-${ts}${rand}`;
};

const placeCustomerOrder = async ({ userId, items, orderType, tableId, offerCode, specialInstructions }) => {
  const settings = await RestaurantSettings.findOne();
  if (settings && !settings.isOpen) {
    const err = new Error('Restaurant is currently closed. Orders cannot be placed right now.');
    err.statusCode = 400;
    throw err;
  }

  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Your cart is empty.');
    err.statusCode = 400;
    throw err;
  }

  if (!['Takeaway', 'Dine-in'].includes(orderType)) {
    const err = new Error('Invalid order type. Choose Takeaway or Dine-in.');
    err.statusCode = 400;
    throw err;
  }

  // Fetch authoritative food items from DB
  const foodIds = items.map((i) => i.foodId || i.food);
  const dbFoods = await Food.find({ _id: { $in: foodIds } });
  const foodMap = new Map(dbFoods.map((f) => [f._id.toString(), f]));

  const orderItems = [];
  let subtotal = 0;

  for (const reqItem of items) {
    const fid = (reqItem.foodId || reqItem.food || '').toString();
    const qty = Number(reqItem.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      const err = new Error('Item quantity must be a positive integer.');
      err.statusCode = 400;
      throw err;
    }

    const dbFood = foodMap.get(fid);
    if (!dbFood) {
      const err = new Error('One or more selected dishes no longer exist.');
      err.statusCode = 404;
      throw err;
    }

    if (!dbFood.isAvailable) {
      const err = new Error(`"${dbFood.name}" is currently out of stock.`);
      err.statusCode = 400;
      throw err;
    }

    orderItems.push({
      food: dbFood._id,
      name: dbFood.name,
      price: dbFood.price,
      quantity: qty,
      isVeg: dbFood.isVeg,
      image: dbFood.image,
    });
    subtotal += dbFood.price * qty;
  }

  // Validate offer if provided
  let appliedOffer = null;
  let discountAmount = 0;
  if (offerCode && offerCode.trim()) {
    const now = new Date();
    const offer = await Offer.findOne({
      code: offerCode.trim().toUpperCase(),
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now },
    });
    if (!offer) {
      const err = new Error('Invalid or expired offer code.');
      err.statusCode = 400;
      throw err;
    }
    if (subtotal < offer.minOrderAmount) {
      const err = new Error(
        `Offer "${offer.code}" requires a minimum order of ₹${offer.minOrderAmount}.`
      );
      err.statusCode = 400;
      throw err;
    }
    appliedOffer = offer;
    discountAmount = Math.round((subtotal * offer.discountPercentage) / 100);
  }

  const taxPct = settings ? settings.taxPercentage : 5;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxable * taxPct) / 100);
  const totalAmount = taxable + taxAmount;

  // Handle Dine-in table atomic reservation
  const orderId = new mongoose.Types.ObjectId();
  let reservedTable = null;

  if (orderType === 'Dine-in') {
    if (!tableId) {
      const err = new Error('Please select an available table for Dine-in.');
      err.statusCode = 400;
      throw err;
    }
    const existingTable = await Table.findById(tableId);
    if (!existingTable) {
      const err = new Error('Selected table does not exist.');
      err.statusCode = 404;
      throw err;
    }
    reservedTable = await reserveTableAtomic(tableId, orderId);
    if (!reservedTable) {
      const err = new Error(
        `Table ${existingTable.tableNumber} is already reserved or occupied. Please choose another table.`
      );
      err.statusCode = 409;
      throw err;
    }
  }

  try {
    const order = await Order.create({
      _id: orderId,
      orderNumber: generateCode('ORD'),
      user: userId,
      items: orderItems,
      orderType,
      table: reservedTable ? reservedTable._id : null,
      tableNumber: reservedTable ? reservedTable.tableNumber : null,
      offer: appliedOffer ? appliedOffer._id : null,
      offerCode: appliedOffer ? appliedOffer.code : null,
      subtotal,
      discountAmount,
      taxAmount,
      totalAmount,
      status: 'Order Placed',
      paymentStatus: 'Unpaid',
      paymentMethod: 'Pay at Restaurant',
      specialInstructions: specialInstructions || '',
      statusHistory: [
        {
          status: 'Order Placed',
          timestamp: new Date(),
          note:
            orderType === 'Dine-in'
              ? `Order placed for Dine-in at Table ${reservedTable.tableNumber}`
              : 'Order placed for Takeaway',
        },
      ],
    });

    const payment = await Payment.create({
      billNumber: generateCode('BILL'),
      order: order._id,
      user: userId,
      amount: totalAmount,
      cashCollected: 0,
      paymentMode: 'Offline Cash / Restaurant Counter',
      status: 'Unpaid',
    });

    return { order, payment, table: reservedTable };
  } catch (err) {
    if (reservedTable) {
      await releaseTableForOrder(orderId);
    }
    throw err;
  }
};

module.exports = { placeCustomerOrder };
