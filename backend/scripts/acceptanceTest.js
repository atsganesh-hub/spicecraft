const assert = require('assert');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env') });

// Force isolated test port and in-memory DB for deterministic acceptance verification
process.env.PORT = '5099';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27999/spicecraft_acceptance_test';
process.env.ALLOW_MEMORY_DB_FALLBACK = 'true';

const { startServer } = require('../server');
const { disconnectDB } = require('../config/db');

const BASE = 'http://127.0.0.1:5099/api';

const req = async (method, urlPath, { token, body } = {}) => {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${BASE}${urlPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, data: json };
};

const runTests = async () => {
  const server = await startServer();
  console.log('--- Running SpiceCraft Full-Stack Acceptance Tests ---');

  try {
    // TEST 1: User Signup & Separate User Login
    const signupRes = await req('POST', '/auth/user/signup', {
      body: {
        name: 'Test Customer',
        email: 'customer1@test.com',
        password: 'Password123',
        phone: '9998887776',
      },
    });
    assert.strictEqual(
      signupRes.status,
      201,
      `Expected 201 on signup, got ${signupRes.status}: ${JSON.stringify(signupRes.data)}`
    );
    assert.strictEqual(signupRes.data.user.role, 'USER');

    const userLoginRes = await req('POST', '/auth/user/login', {
      body: {
        email: 'customer1@test.com',
        password: 'Password123',
      },
    });
    assert.strictEqual(userLoginRes.status, 200);
    const userToken = userLoginRes.data.token;
    console.log('PASS [TEST 1]: User signup & dedicated User login');

    // TEST 2: Separate Admin Login & cross-portal rejection
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@spicecraft.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';

    const adminLoginRes = await req('POST', '/auth/admin/login', {
      body: {
        email: adminEmail,
        password: adminPassword,
      },
    });
    assert.strictEqual(adminLoginRes.status, 200);
    assert.strictEqual(adminLoginRes.data.user.role, 'ADMIN');
    const adminToken = adminLoginRes.data.token;

    // Admin trying to use User login must fail (403)
    const adminOnUserPortal = await req('POST', '/auth/user/login', {
      body: {
        email: adminEmail,
        password: adminPassword,
      },
    });
    assert.strictEqual(adminOnUserPortal.status, 403);

    // User trying to use Admin login must fail (403)
    const userOnAdminPortal = await req('POST', '/auth/admin/login', {
      body: {
        email: 'customer1@test.com',
        password: 'Password123',
      },
    });
    assert.strictEqual(userOnAdminPortal.status, 403);
    console.log('PASS [TEST 2]: Separate Admin login & strict cross-portal rejection');

    // TEST 3: User cannot access Admin Dashboard / APIs
    const userHitAdmin = await req('GET', '/admin/reports', { token: userToken });
    assert.strictEqual(userHitAdmin.status, 403);
    console.log('PASS [TEST 3]: User blocked from Admin routes (403 Forbidden)');

    // TEST 4: Admin cannot access User-only routes
    const adminHitUser = await req('GET', '/user/orders', { token: adminToken });
    assert.strictEqual(adminHitUser.status, 403);
    console.log('PASS [TEST 4]: Admin blocked from User-only routes (403 Forbidden)');

    // TEST 5: Admin adds a new food item -> appears in User Explore
    const createFoodRes = await req('POST', '/admin/foods', {
      token: adminToken,
      body: {
        name: 'Chef Special Rogan Josh',
        description: 'Slow-braised Kashmiri lamb curry with saffron and aromatic spices.',
        price: 420,
        category: 'Meals',
        isVeg: false,
        isAvailable: true,
      },
    });
    assert.strictEqual(createFoodRes.status, 201);
    const createdFood = createFoodRes.data.food;

    const exploreRes = await req('GET', '/public/foods?search=Rogan%20Josh');
    assert.strictEqual(exploreRes.status, 200);
    assert.ok(
      exploreRes.data.foods.some((f) => f._id === createdFood._id),
      'New food item must appear in User Explore'
    );
    console.log('PASS [TEST 5]: Admin adds new food -> appears in User Explore');

    // TEST 6: User places Takeaway order -> Admin sees order
    const takeawayOrderRes = await req('POST', '/user/orders', {
      token: userToken,
      body: {
        items: [{ foodId: createdFood._id, quantity: 2 }],
        orderType: 'Takeaway',
      },
    });
    assert.strictEqual(takeawayOrderRes.status, 201);
    const takeawayOrder = takeawayOrderRes.data.order;
    const takeawayBill = takeawayOrderRes.data.payment;

    const adminOrdersRes = await req('GET', '/admin/orders', { token: adminToken });
    assert.strictEqual(adminOrdersRes.status, 200);
    assert.ok(
      adminOrdersRes.data.orders.some((o) => o._id === takeawayOrder._id),
      'Admin must see newly placed Takeaway order'
    );
    console.log('PASS [TEST 6]: User Takeaway order visible in Admin Order Management');

    // TEST 7: Dine-in table reservation & duplicate booking prevention
    const tablesRes = await req('GET', '/public/tables');
    const availableTable = tablesRes.data.tables.find((t) => t.status === 'Available');
    assert.ok(availableTable, 'Expected an available table');

    const dineInRes = await req('POST', '/user/orders', {
      token: userToken,
      body: {
        items: [{ foodId: createdFood._id, quantity: 1 }],
        orderType: 'Dine-in',
        tableId: availableTable._id,
      },
    });
    assert.strictEqual(dineInRes.status, 201);
    assert.strictEqual(dineInRes.data.table.status, 'Reserved');

    // Second booking attempt for the same table must be rejected (409)
    const duplicateTableRes = await req('POST', '/user/orders', {
      token: userToken,
      body: {
        items: [{ foodId: createdFood._id, quantity: 1 }],
        orderType: 'Dine-in',
        tableId: availableTable._id,
      },
    });
    assert.strictEqual(duplicateTableRes.status, 409);
    console.log('PASS [TEST 7]: Dine-in table reserved & duplicate reservation prevented');

    // TEST 8: Admin updates order status -> User sees updated status
    const statusUpdateRes = await req('PATCH', `/admin/orders/${takeawayOrder._id}/status`, {
      token: adminToken,
      body: { status: 'Preparing' },
    });
    assert.strictEqual(statusUpdateRes.status, 200);
    assert.strictEqual(statusUpdateRes.data.order.status, 'Preparing');

    const myOrdersRes = await req('GET', '/user/orders', { token: userToken });
    const updatedUserOrder = myOrdersRes.data.orders.find((o) => o._id === takeawayOrder._id);
    assert.strictEqual(updatedUserOrder.status, 'Preparing');
    console.log('PASS [TEST 8]: Admin order status update reflected on User Orders');

    // TEST 9: Admin marks offline payment as Paid -> Dashboard cash collection updates
    const beforeReports = await req('GET', '/admin/reports', { token: adminToken });
    const beforeCash = beforeReports.data.summary.todaysCashCollected;

    const markPaidRes = await req('PATCH', `/admin/bills/${takeawayBill._id}/pay`, {
      token: adminToken,
      body: { cashCollected: takeawayOrder.totalAmount },
    });
    assert.strictEqual(markPaidRes.status, 200);
    assert.strictEqual(markPaidRes.data.bill.status, 'Paid');

    const afterReports = await req('GET', '/admin/reports', { token: adminToken });
    assert.strictEqual(
      afterReports.data.summary.todaysCashCollected,
      beforeCash + takeawayOrder.totalAmount
    );
    console.log('PASS [TEST 9]: Offline payment marked Paid & Dashboard cash collection updated');

    // TEST 10: Admin marks restaurant Closed -> Users cannot place new orders
    const closeRes = await req('PUT', '/admin/settings', {
      token: adminToken,
      body: { isOpen: false },
    });
    assert.strictEqual(closeRes.status, 200);
    assert.strictEqual(closeRes.data.settings.isOpen, false);

    const closedOrderAttempt = await req('POST', '/user/orders', {
      token: userToken,
      body: {
        items: [{ foodId: createdFood._id, quantity: 1 }],
        orderType: 'Takeaway',
      },
    });
    assert.strictEqual(closedOrderAttempt.status, 400);
    console.log('PASS [TEST 10]: Closed restaurant rejects new customer orders');

    console.log('--- ALL 10 ACCEPTANCE TESTS PASSED ---');
  } finally {
    await disconnectDB();
    server.close();
  }
};

runTests().catch((err) => {
  console.error('Acceptance test failed:', err);
  process.exit(1);
});
