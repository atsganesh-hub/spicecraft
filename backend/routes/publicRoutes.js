const express = require('express');
const {
  getWelcomeData,
  getFoods,
  getTablesSummary,
  getPublicOffers,
  getPublicReviews,
  getSettings,
} = require('../controllers/publicController');

const router = express.Router();

router.get('/welcome', getWelcomeData);
router.get('/foods', getFoods);
router.get('/tables', getTablesSummary);
router.get('/offers', getPublicOffers);
router.get('/reviews', getPublicReviews);
router.get('/settings', getSettings);

module.exports = router;
