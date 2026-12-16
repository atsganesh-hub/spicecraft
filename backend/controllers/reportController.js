const Order = require('../models/Order');
const { getDashboardAndReports } = require('../services/reportService');

const getReports = async (req, res, next) => {
  try {
    const data = await getDashboardAndReports();
    res.json(data);
  } catch (err) {
    next(err);
  }
};

const exportReportsCSV = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const headers = [
      'Order Number',
      'Date',
      'Customer Name',
      'Customer Email',
      'Order Type',
      'Table',
      'Items Count',
      'Subtotal',
      'Discount',
      'Tax',
      'Total Amount',
      'Order Status',
      'Payment Status',
    ];

    const rows = orders.map((o) => [
      escapeCsv(o.orderNumber),
      escapeCsv(new Date(o.createdAt).toISOString()),
      escapeCsv(o.user?.name || 'Guest'),
      escapeCsv(o.user?.email || ''),
      escapeCsv(o.orderType),
      escapeCsv(o.tableNumber || 'N/A'),
      escapeCsv(o.items.reduce((s, i) => s + i.quantity, 0)),
      escapeCsv(o.subtotal),
      escapeCsv(o.discountAmount),
      escapeCsv(o.taxAmount),
      escapeCsv(o.totalAmount),
      escapeCsv(o.status),
      escapeCsv(o.paymentStatus),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="spicecraft-orders-report.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = { getReports, exportReportsCSV };
