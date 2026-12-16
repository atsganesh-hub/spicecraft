const mongoose = require('mongoose');

const TABLE_STATUSES = ['Available', 'Reserved', 'Occupied'];

const tableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: [true, 'Table number is required'],
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: 1,
      max: 20,
      default: 4,
    },
    location: {
      type: String,
      trim: true,
      default: 'Main Dining Hall',
    },
    status: {
      type: String,
      enum: TABLE_STATUSES,
      default: 'Available',
    },
    currentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Table', tableSchema);
module.exports.TABLE_STATUSES = TABLE_STATUSES;
