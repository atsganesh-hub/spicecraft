const Order = require('../models/Order');
const Payment = require('../models/Payment');

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfWeek = (date = new Date()) => {
  const d = startOfDay(date);
  const day = d.getDay();
  const diff = d.getDate() - day;
  d.setDate(diff);
  return d;
};

const startOfMonth = (date = new Date()) => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

const startOfYear = (date = new Date()) => {
  return new Date(date.getFullYear(), 0, 1);
};

const getDashboardAndReports = async () => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const weekStart = startOfWeek(now);
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  const [orders, payments] = await Promise.all([
    Order.find({})
      .populate('user', 'name email phone')
      .populate('table', 'tableNumber status')
      .sort({ createdAt: -1 }),
    Payment.find({})
      .populate('order', 'orderNumber orderType status createdAt')
      .populate('user', 'name email')
      .sort({ createdAt: -1 }),
  ]);

  // Order counts
  const todaysOrders = orders.filter((o) => o.createdAt >= todayStart);
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'Completed').length;
  const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
  const pendingOrders = orders.filter((o) =>
    ['Order Placed', 'Accepted', 'Preparing', 'Ready'].includes(o.status)
  ).length;

  // Cash & Revenue from real Payment records
  const paidPayments = payments.filter((p) => p.status === 'Paid');
  const unpaidPayments = payments.filter((p) => {
    const ordStatus = p.order?.status;
    return p.status === 'Unpaid' && ordStatus !== 'Cancelled';
  });

  const sumCollected = (list) =>
    list.reduce((acc, p) => acc + (p.cashCollected > 0 ? p.cashCollected : p.amount), 0);

  const todaysCashCollected = sumCollected(
    paidPayments.filter((p) => (p.paidAt || p.updatedAt) >= todayStart)
  );
  const todaysPendingPayments = unpaidPayments
    .filter((p) => p.createdAt >= todayStart)
    .reduce((acc, p) => acc + p.amount, 0);

  const dailyRevenue = todaysCashCollected;
  const weeklyRevenue = sumCollected(
    paidPayments.filter((p) => (p.paidAt || p.updatedAt) >= weekStart)
  );
  const monthlyIncome = sumCollected(
    paidPayments.filter((p) => (p.paidAt || p.updatedAt) >= monthStart)
  );
  const yearlyRevenue = sumCollected(
    paidPayments.filter((p) => (p.paidAt || p.updatedAt) >= yearStart)
  );
  const totalCashCollected = sumCollected(paidPayments);
  const totalPendingAmount = unpaidPayments.reduce((acc, p) => acc + p.amount, 0);

  // Dish popularity & Veg vs Non-Veg & Order types
  const dishStatsMap = new Map();
  let vegItemCount = 0;
  let nonVegItemCount = 0;
  let vegRevenue = 0;
  let nonVegRevenue = 0;
  let takeawayCount = 0;
  let dineInCount = 0;

  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    if (order.orderType === 'Takeaway') takeawayCount += 1;
    if (order.orderType === 'Dine-in') dineInCount += 1;

    for (const item of order.items) {
      const key = item.name;
      const existing = dishStatsMap.get(key) || {
        name: item.name,
        quantity: 0,
        revenue: 0,
        isVeg: item.isVeg,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.price * item.quantity;
      dishStatsMap.set(key, existing);

      if (item.isVeg) {
        vegItemCount += item.quantity;
        vegRevenue += item.price * item.quantity;
      } else {
        nonVegItemCount += item.quantity;
        nonVegRevenue += item.price * item.quantity;
      }
    }
  }

  const dishStats = Array.from(dishStatsMap.values()).sort((a, b) => b.quantity - a.quantity);
  const mostPopularDish = dishStats[0] || null;
  const leastOrderedDish = dishStats.length > 0 ? dishStats[dishStats.length - 1] : null;

  // Last 7 days revenue & order trend for Recharts
  const last7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = startOfDay(new Date(now.getTime() - i * 86400000));
    const nextD = new Date(d.getTime() + 86400000);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayOrders = orders.filter((o) => o.createdAt >= d && o.createdAt < nextD);
    const dayPaid = paidPayments.filter((p) => {
      const t = p.paidAt || p.updatedAt;
      return t >= d && t < nextD;
    });
    last7Days.push({
      date: label,
      orders: dayOrders.length,
      revenue: sumCollected(dayPaid),
    });
  }

  const orderStatusBreakdown = [
    { name: 'Pending', value: pendingOrders },
    { name: 'Completed', value: completedOrders },
    { name: 'Cancelled', value: cancelledOrders },
  ];

  const orderTypeBreakdown = [
    { name: 'Takeaway', value: takeawayCount },
    { name: 'Dine-in', value: dineInCount },
  ];

  const vegNonVegBreakdown = [
    { name: 'Veg', items: vegItemCount, revenue: vegRevenue },
    { name: 'Non-Veg', items: nonVegItemCount, revenue: nonVegRevenue },
  ];

  return {
    summary: {
      todaysTotalOrders: todaysOrders.length,
      todaysCashCollected,
      todaysPendingPayments,
      monthlyIncome,
      dailyRevenue,
      weeklyRevenue,
      yearlyRevenue,
      totalCashCollected,
      totalPendingAmount,
      totalOrders,
      completedOrders,
      pendingOrders,
      cancelledOrders,
      mostPopularDish,
      leastOrderedDish,
      takeawayCount,
      dineInCount,
      vegItemCount,
      nonVegItemCount,
    },
    charts: {
      last7Days,
      orderStatusBreakdown,
      orderTypeBreakdown,
      vegNonVegBreakdown,
      topDishes: dishStats.slice(0, 6),
    },
    recentOrders: orders.slice(0, 8),
  };
};

module.exports = { getDashboardAndReports };
