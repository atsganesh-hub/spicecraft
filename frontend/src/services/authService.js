import api from './api';

export const userSignup = async (payload) => {
  const { data } = await api.post('/auth/user/signup', payload);
  return data;
};

export const userLogin = async (payload) => {
  const { data } = await api.post('/auth/user/login', payload);
  return data;
};

export const adminLogin = async (payload) => {
  const { data } = await api.post('/auth/admin/login', payload);
  return data;
};

export const fetchMe = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const requestPasswordReset = async (payload) => {
  const { data } = await api.post('/auth/forgot-password', payload);
  return data;
};

export const confirmPasswordReset = async (payload) => {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
};
