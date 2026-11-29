import { apiRequest, PEMBUKUAN_API } from './client';

export const getPembukuan = (tanggal = '') => {
  const query = tanggal ? `?tanggal=${encodeURIComponent(tanggal)}` : '';
  return apiRequest(PEMBUKUAN_API, `/pembukuan${query}`);
};
