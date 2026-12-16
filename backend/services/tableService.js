const Table = require('../models/Table');

const reserveTableAtomic = async (tableId, orderId) => {
  const updated = await Table.findOneAndUpdate(
    { _id: tableId, status: 'Available' },
    { $set: { status: 'Reserved', currentOrder: orderId } },
    { new: true }
  );
  return updated;
};

const releaseTableForOrder = async (orderId) => {
  if (!orderId) return null;
  return Table.findOneAndUpdate(
    { currentOrder: orderId },
    { $set: { status: 'Available', currentOrder: null } },
    { new: true }
  );
};

const occupyTableForOrder = async (orderId) => {
  if (!orderId) return null;
  return Table.findOneAndUpdate(
    { currentOrder: orderId },
    { $set: { status: 'Occupied' } },
    { new: true }
  );
};

module.exports = {
  reserveTableAtomic,
  releaseTableForOrder,
  occupyTableForOrder,
};
