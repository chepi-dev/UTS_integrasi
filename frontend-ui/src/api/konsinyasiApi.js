import { apiRequest, STOK_API } from './client';

export const getKonsinyasi = ({ status = '', tanggal = '' } = {}) => {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (tanggal) params.append('tanggal', tanggal);

  const query = params.toString() ? `?${params.toString()}` : '';
  return apiRequest(STOK_API, `/konsinyasi${query}`);
};

export const getDetailKonsinyasi = (kodeManifest) =>
  apiRequest(STOK_API, `/konsinyasi/${encodeURIComponent(kodeManifest)}`);

export const ambilKonsinyasi = (payload) =>
  apiRequest(STOK_API, '/konsinyasi', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const setorKonsinyasi = (kodeManifest, payload) =>
  apiRequest(STOK_API, `/konsinyasi/${encodeURIComponent(kodeManifest)}/setoran`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
