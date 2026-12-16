const mongoose = require('mongoose');

const restaurantSettingsSchema = new mongoose.Schema(
  {
    restaurantName: {
      type: String,
      default: 'SpiceCraft Kitchen',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Authentic Heritage Flavors & Craft Dining',
      trim: true,
    },
    description: {
      type: String,
      default:
        'A warm neighborhood kitchen serving slow-cooked biryanis, smoky tandoori starters, comforting homestyle meals, and handcrafted desserts — freshly prepared to order for dine-in and takeaway.',
    },
    logo: {
      type: String,
      default: '',
    },
    bannerImage: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      default: '42 Heritage Spice Lane, Indiranagar, Bengaluru 560038',
    },
    phone: {
      type: String,
      default: '+91 98765 43210',
    },
    email: {
      type: String,
      default: 'hello@spicecraft.com',
    },
    mapLink: {
      type: String,
      default: 'https://maps.google.com/?q=Indiranagar,Bengaluru',
    },
    openingTime: {
      type: String,
      default: '11:00 AM',
    },
    closingTime: {
      type: String,
      default: '11:00 PM',
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    taxPercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 30,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RestaurantSettings', restaurantSettingsSchema);
