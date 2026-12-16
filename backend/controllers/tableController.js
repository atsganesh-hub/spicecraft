const Table = require('../models/Table');

const getTablesAdmin = async (req, res, next) => {
  try {
    const tables = await Table.find({})
      .populate({
        path: 'currentOrder',
        select: 'orderNumber status totalAmount user',
        populate: { path: 'user', select: 'name phone' },
      })
      .sort({ tableNumber: 1 });

    const summary = {
      total: tables.length,
      available: tables.filter((t) => t.status === 'Available').length,
      occupied: tables.filter((t) => t.status === 'Occupied').length,
      reserved: tables.filter((t) => t.status === 'Reserved').length,
    };

    res.json({ tables, summary });
  } catch (err) {
    next(err);
  }
};

const createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity, location } = req.body;
    if (!tableNumber || !tableNumber.trim()) {
      return res.status(400).json({ message: 'Table number is required.' });
    }

    const table = await Table.create({
      tableNumber: tableNumber.trim().toUpperCase(),
      capacity: Number(capacity) || 4,
      location: location ? location.trim() : 'Main Dining Hall',
      status: 'Available',
    });

    res.status(201).json({ message: `Table ${table.tableNumber} added.`, table });
  } catch (err) {
    next(err);
  }
};

const updateTableStatus = async (req, res, next) => {
  try {
    const { status, capacity, location } = req.body;
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found.' });
    }

    if (status) {
      if (!['Available', 'Reserved', 'Occupied'].includes(status)) {
        return res.status(400).json({ message: 'Invalid table status.' });
      }
      table.status = status;
      if (status === 'Available') {
        table.currentOrder = null;
      }
    }
    if (capacity !== undefined) table.capacity = Number(capacity);
    if (location !== undefined) table.location = location.trim();

    await table.save();
    res.json({ message: `Table ${table.tableNumber} updated.`, table });
  } catch (err) {
    next(err);
  }
};

const releaseTable = async (req, res, next) => {
  try {
    const table = await Table.findByIdAndUpdate(
      req.params.id,
      { $set: { status: 'Available', currentOrder: null } },
      { new: true }
    );
    if (!table) {
      return res.status(404).json({ message: 'Table not found.' });
    }
    res.json({ message: `Table ${table.tableNumber} released and now Available.`, table });
  } catch (err) {
    next(err);
  }
};

const deleteTable = async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found.' });
    }
    if (table.status !== 'Available') {
      return res.status(400).json({
        message: 'Release the table before deleting it.',
      });
    }
    await table.deleteOne();
    res.json({ message: `Table ${table.tableNumber} removed.` });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTablesAdmin,
  createTable,
  updateTableStatus,
  releaseTable,
  deleteTable,
};
