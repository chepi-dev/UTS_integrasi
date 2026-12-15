import { apiRequest, STOK_API } from './client';

export const getProduk = () => apiRequest(STOK_API, '/produk');

export const createProduk = (payload) =>
  apiRequest(STOK_API, '/produk', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const tambahProduksi = (kodeProduk, payload) =>
  apiRequest(STOK_API, `/produk/${encodeURIComponent(kodeProduk)}/produksi`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const kurangiStokBasi = (kodeProduk, payload) =>
  apiRequest(STOK_API, `/produk/${encodeURIComponent(kodeProduk)}/stok-basi`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
