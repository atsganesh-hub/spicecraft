const Food = require('../models/Food');
const Offer = require('../models/Offer');
const Review = require('../models/Review');
const Table = require('../models/Table');
const RestaurantSettings = require('../models/RestaurantSettings');

const getWelcomeData = async (req, res, next) => {
  try {
    const now = new Date();
    const [settings, famousDishes, specialDishes, popularDishes, offers, reviews] =
      await Promise.all([
        RestaurantSettings.findOne(),
        Food.find({ isFamous: true }).sort({ averageRating: -1 }).limit(6),
        Food.find({ isTodaysSpecial: true }).limit(6),
        Food.find({ isPopular: true }).limit(8),
        Offer.find({
          isActive: true,
          validFrom: { $lte: now },
          validUntil: { $gte: now },
        }).sort({ discountPercentage: -1 }),
        Review.find({ isAppropriate: true })
          .populate('user', 'name')
          .populate('food', 'name')
          .sort({ createdAt: -1 })
          .limit(8),
      ]);

    res.json({
      settings,
      famousDishes,
      specialDishes,
      popularDishes,
      offers,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

const getFoods = async (req, res, next) => {
  try {
    const { search, category, veg, sort, availableOnly } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (veg === 'true') filter.isVeg = true;
    if (veg === 'false') filter.isVeg = false;
    if (availableOnly === 'true') filter.isAvailable = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    if (sort === 'price_desc') sortObj = { price: -1 };
    if (sort === 'rating') sortObj = { averageRating: -1 };

    const foods = await Food.find(filter).sort(sortObj);
    res.json({ foods });
  } catch (err) {
    next(err);
  }
};

const getTablesSummary = async (req, res, next) => {
  try {
    const tables = await Table.find({}).sort({ tableNumber: 1 });
    const total = tables.length;
    const available = tables.filter((t) => t.status === 'Available').length;
    const occupied = tables.filter((t) => t.status === 'Occupied').length;
    const reserved = tables.filter((t) => t.status === 'Reserved').length;

    res.json({
      tables,
      summary: { total, available, occupied, reserved },
    });
  } catch (err) {
    next(err);
  }
};

const getPublicOffers = async (req, res, next) => {
  try {
    const now = new Date();
    const offers = await Offer.find({
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now },
    }).sort({ discountPercentage: -1 });
    res.json({ offers });
  } catch (err) {
    next(err);
  }
};

const getPublicReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ isAppropriate: true })
      .populate('user', 'name')
      .populate('food', 'name image')
      .sort({ createdAt: -1 });

    const total = reviews.length;
    const averageRating =
      total > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1))
        : 4.8;

    res.json({ reviews, averageRating, total });
  } catch (err) {
    next(err);
  }
};

const getSettings = async (req, res, next) => {
  try {
    const settings = await RestaurantSettings.findOne();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWelcomeData,
  getFoods,
  getTablesSummary,
  getPublicOffers,
  getPublicReviews,
  getSettings,
};
