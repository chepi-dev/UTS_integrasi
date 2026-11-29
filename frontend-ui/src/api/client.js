export const STOK_API = 'http://localhost:8000/api/v1';
export const PEMBUKUAN_API = 'http://localhost:8002/api/v1';

export async function apiRequest(baseUrl, endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.title || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.detail = data.detail || 'Permintaan gagal diproses.';
    error.errors = data.errors || null;
    throw error;
  }

  return data;
}