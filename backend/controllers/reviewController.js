const Review = require('../models/Review');
const Food = require('../models/Food');

const recalculateFoodRating = async (foodId) => {
  if (!foodId) return;
  const reviews = await Review.find({ food: foodId, isAppropriate: true });
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number((reviews.reduce((s, r) => s + r.rating, 0) / totalReviews).toFixed(1))
      : 4.5;
  await Food.findByIdAndUpdate(foodId, { averageRating, totalReviews });
};

const createReview = async (req, res, next) => {
  try {
    const { foodId, orderId, rating, comment } = req.body;
    if (!rating || !comment || !comment.trim()) {
      return res.status(400).json({ message: 'Rating and comment are required.' });
    }

    const review = await Review.create({
      user: req.user._id,
      food: foodId || null,
      order: orderId || null,
      rating: Number(rating),
      comment: comment.trim(),
      isAppropriate: true,
    });

    if (foodId) {
      await recalculateFoodRating(foodId);
    }

    const populated = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('food', 'name');

    res.status(201).json({ message: 'Thank you for your review!', review: populated });
  } catch (err) {
    next(err);
  }
};

const getAllReviewsAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find({})
      .populate('user', 'name email')
      .populate('food', 'name category')
      .sort({ createdAt: -1 });

    const appropriate = reviews.filter((r) => r.isAppropriate);
    const averageRestaurantRating =
      appropriate.length > 0
        ? Number((appropriate.reduce((s, r) => s + r.rating, 0) / appropriate.length).toFixed(1))
        : 0;

    res.json({ reviews, averageRestaurantRating });
  } catch (err) {
    next(err);
  }
};

const moderateReview = async (req, res, next) => {
  try {
    const { isAppropriate, moderationNote } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    if (typeof isAppropriate === 'boolean') review.isAppropriate = isAppropriate;
    if (moderationNote !== undefined) review.moderationNote = moderationNote;
    await review.save();

    if (review.food) {
      await recalculateFoodRating(review.food);
    }

    res.json({
      message: review.isAppropriate ? 'Review approved and visible.' : 'Review hidden as inappropriate.',
      review,
    });
  } catch (err) {
    next(err);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }
    const foodId = review.food;
    await review.deleteOne();
    if (foodId) {
      await recalculateFoodRating(foodId);
    }
    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReview,
  getAllReviewsAdmin,
  moderateReview,
  deleteReview,
};
