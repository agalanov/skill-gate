import api from './api';

const chatService = {
  getMessages: (orderId, page) => api.get(`/chat/${orderId}`, { params: { page } }),
  sendMessage: (orderId, messageData) => api.post(`/chat/${orderId}`, messageData),
};

export default chatService;
