import api from './api';

export const contactSupport = (data) => {
  return api.post('/support/contact', data);
};
