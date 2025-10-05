import api from './api';

export const createOrder = async (orderData) => {
  const res = await api.post('/orders', orderData);
  return res.data?.data?.order || null;
};

export const getMyOrders = async (params = {}) => {
  const res = await api.get('/orders', { params });
  return res.data?.data?.orders || [];
};

export default { createOrder, getMyOrders };


