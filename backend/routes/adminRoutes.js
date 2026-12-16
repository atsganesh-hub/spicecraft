const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const {
  getAllFoodsAdmin,
  createFood,
  updateFood,
  toggleFoodAvailability,
  deleteFood,
} = require('../controllers/foodController');
const {
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
} = require('../controllers/orderController');
const {
  getTablesAdmin,
  createTable,
  updateTableStatus,
  releaseTable,
  deleteTable,
} = require('../controllers/tableController');
const {
  getBillsAdmin,
  markBillPaid,
  markBillUnpaid,
} = require('../controllers/paymentController');
const {
  getAllOffersAdmin,
  createOffer,
  updateOffer,
  deleteOffer,
} = require('../controllers/offerController');
const {
  getAllReviewsAdmin,
  moderateReview,
  deleteReview,
} = require('../controllers/reviewController');
const {
  getCustomersAdmin,
  getCustomerOrdersAdmin,
} = require('../controllers/customerController');
const {
  getReports,
  exportReportsCSV,
} = require('../controllers/reportController');
const {
  getSettingsAdmin,
  updateSettingsAdmin,
} = require('../controllers/settingsController');

const router = express.Router();

router.use(protect, authorize('ADMIN'));

// Foods
router.get('/foods', getAllFoodsAdmin);
router.post('/foods', upload.single('image'), createFood);
router.put('/foods/:id', upload.single('image'), updateFood);
router.patch('/foods/:id/toggle', toggleFoodAvailability);
router.delete('/foods/:id', deleteFood);

// Orders
router.get('/orders', getAllOrdersAdmin);
router.patch('/orders/:id/status', updateOrderStatusAdmin);

// Tables
router.get('/tables', getTablesAdmin);
router.post('/tables', createTable);
router.patch('/tables/:id', updateTableStatus);
router.patch('/tables/:id/release', releaseTable);
router.delete('/tables/:id', deleteTable);

// Bills & Offline Payments
router.get('/bills', getBillsAdmin);
router.patch('/bills/:id/pay', markBillPaid);
router.patch('/bills/:id/unpay', markBillUnpaid);

// Offers
router.get('/offers', getAllOffersAdmin);
router.post('/offers', createOffer);
router.put('/offers/:id', updateOffer);
router.delete('/offers/:id', deleteOffer);

// Reviews
router.get('/reviews', getAllReviewsAdmin);
router.patch('/reviews/:id/moderate', moderateReview);
router.delete('/reviews/:id', deleteReview);

// Customers
router.get('/customers', getCustomersAdmin);
router.get('/customers/:id/orders', getCustomerOrdersAdmin);

// Dashboard & Reports
router.get('/reports', getReports);
router.get('/reports/export', exportReportsCSV);

// Settings
router.get('/settings', getSettingsAdmin);
router.put('/settings', upload.single('logo'), updateSettingsAdmin);

module.exports = router;
