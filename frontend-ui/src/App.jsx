import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { apiRequest, STOK_API } from './api/client';

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogout = async () => {
    try {
      await apiRequest(STOK_API, '/auth/logout', { method: 'POST' });
    } catch {
      // Abaikan jika token sudah kedaluwarsa
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  if (!user) {
    return <LoginPage onLoginSuccess={setUser} />;
  }

  return <DashboardPage user={user} onLogout={handleLogout} />;
}