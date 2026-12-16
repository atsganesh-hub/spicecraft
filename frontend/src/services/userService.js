import api from './api';

export const fetchWelcomeData = async () => {
  const { data } = await api.get('/public/welcome');
  return data;
};

export const fetchPublicFoods = async (params = {}) => {
  const { data } = await api.get('/public/foods', { params });
  return data;
};

export const fetchPublicTables = async () => {
  const { data } = await api.get('/public/tables');
  return data;
};

export const fetchPublicOffers = async () => {
  const { data } = await api.get('/public/offers');
  return data;
};

export const fetchPublicReviews = async () => {
  const { data } = await api.get('/public/reviews');
  return data;
};

export const fetchPublicSettings = async () => {
  const { data } = await api.get('/public/settings');
  return data;
};

export const updateUserProfile = async (payload) => {
  const { data } = await api.put('/user/profile', payload);
  return data;
};

export const placeOrder = async (payload) => {
  const { data } = await api.post('/user/orders', payload);
  return data;
};

export const fetchMyOrders = async () => {
  const { data } = await api.get('/user/orders');
  return data;
};

export const cancelMyOrder = async (orderId) => {
  const { data } = await api.patch(`/user/orders/${orderId}/cancel`);
  return data;
};

export const submitReview = async (payload) => {
  const { data } = await api.post('/user/reviews', payload);
  return data;
};
