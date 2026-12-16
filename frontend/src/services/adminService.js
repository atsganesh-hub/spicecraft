import api from './api';

export const fetchAdminReports = async () => {
  const { data } = await api.get('/admin/reports');
  return data;
};

export const exportAdminReportsCsv = async () => {
  const response = await api.get('/admin/reports/export', { responseType: 'blob' });
  return response.data;
};

// Foods
export const fetchAdminFoods = async () => {
  const { data } = await api.get('/admin/foods');
  return data;
};

export const createAdminFood = async (formData) => {
  const { data } = await api.post('/admin/foods', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const updateAdminFood = async (id, formData) => {
  const { data } = await api.put(`/admin/foods/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const toggleAdminFoodAvailability = async (id) => {
  const { data } = await api.patch(`/admin/foods/${id}/toggle`);
  return data;
};

export const deleteAdminFood = async (id) => {
  const { data } = await api.delete(`/admin/foods/${id}`);
  return data;
};

// Orders
export const fetchAdminOrders = async (params = {}) => {
  const { data } = await api.get('/admin/orders', { params });
  return data;
};

export const updateAdminOrderStatus = async (id, payload) => {
  const { data } = await api.patch(`/admin/orders/${id}/status`, payload);
  return data;
};

// Tables
export const fetchAdminTables = async () => {
  const { data } = await api.get('/admin/tables');
  return data;
};

export const createAdminTable = async (payload) => {
  const { data } = await api.post('/admin/tables', payload);
  return data;
};

export const updateAdminTable = async (id, payload) => {
  const { data } = await api.patch(`/admin/tables/${id}`, payload);
  return data;
};

export const releaseAdminTable = async (id) => {
  const { data } = await api.patch(`/admin/tables/${id}/release`);
  return data;
};

export const deleteAdminTable = async (id) => {
  const { data } = await api.delete(`/admin/tables/${id}`);
  return data;
};

// Bills & Payments
export const fetchAdminBills = async (params = {}) => {
  const { data } = await api.get('/admin/bills', { params });
  return data;
};

export const markAdminBillPaid = async (id, payload) => {
  const { data } = await api.patch(`/admin/bills/${id}/pay`, payload);
  return data;
};

export const markAdminBillUnpaid = async (id) => {
  const { data } = await api.patch(`/admin/bills/${id}/unpay`);
  return data;
};

// Offers
export const fetchAdminOffers = async () => {
  const { data } = await api.get('/admin/offers');
  return data;
};

export const createAdminOffer = async (payload) => {
  const { data } = await api.post('/admin/offers', payload);
  return data;
};

export const updateAdminOffer = async (id, payload) => {
  const { data } = await api.put(`/admin/offers/${id}`, payload);
  return data;
};

export const deleteAdminOffer = async (id) => {
  const { data } = await api.delete(`/admin/offers/${id}`);
  return data;
};

// Reviews
export const fetchAdminReviews = async () => {
  const { data } = await api.get('/admin/reviews');
  return data;
};

export const moderateAdminReview = async (id, payload) => {
  const { data } = await api.patch(`/admin/reviews/${id}/moderate`, payload);
  return data;
};

export const deleteAdminReview = async (id) => {
  const { data } = await api.delete(`/admin/reviews/${id}`);
  return data;
};

// Customers
export const fetchAdminCustomers = async () => {
  const { data } = await api.get('/admin/customers');
  return data;
};

export const fetchAdminCustomerOrders = async (id) => {
  const { data } = await api.get(`/admin/customers/${id}/orders`);
  return data;
};

// Settings
export const fetchAdminSettings = async () => {
  const { data } = await api.get('/admin/settings');
  return data;
};

export const updateAdminSettings = async (formData) => {
  const { data } = await api.put('/admin/settings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
