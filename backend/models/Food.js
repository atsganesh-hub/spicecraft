const mongoose = require('mongoose');

const FOOD_CATEGORIES = [
  'Biryani',
  'Starters',
  'Meals',
  'Chinese',
  'Desserts',
  'Drinks',
];

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Food description is required'],
      trim: true,
      maxlength: 500,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least 1'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: FOOD_CATEGORIES,
    },
    isVeg: {
      type: Boolean,
      required: true,
      default: true,
    },
    image: {
      type: String,
      default: '',
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFamous: {
      type: Boolean,
      default: false,
    },
    isTodaysSpecial: {
      type: Boolean,
      default: false,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    averageRating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

foodSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Food', foodSchema);
module.exports.FOOD_CATEGORIES = FOOD_CATEGORIES;
