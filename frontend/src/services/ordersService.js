import api from './api';

const ordersService = {
  getOrders: (params) => api.get('/orders', { params }),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (orderData) => api.post('/orders', orderData),
  placeBid: (orderId, bidData) => api.post(`/orders/${orderId}/bids`, bidData),
};

export default ordersService;
