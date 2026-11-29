import { apiRequest, STOK_API } from './client';

export const getPedagang = () => apiRequest(STOK_API, '/pedagang');

export const createPedagang = (payload) =>
  apiRequest(STOK_API, '/pedagang', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
