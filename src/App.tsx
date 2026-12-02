import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Orders } from './pages/Orders';
import { Sales } from './pages/Sales';
import { Login } from './pages/Login';
import { UsersPage } from './pages/Users';
import { Backup } from './pages/Backup';
import { User, UserRole } from './types';
import { DB } from './services/db';

const SESSION_KEY = 'sigec_session';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  // Load session from local storage on mount (simple persistence).
  // Wrapped in try/catch: se o valor salvo estiver corrompido ou em um
  // formato antigo incompatível, JSON.parse lançaria uma exceção não tratada
  // e quebraria a aplicação inteira na inicialização, sem chance de o usuário
  // sequer ver a tela de login.
  useEffect(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
    DB.users.logout();
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Role Guard Helper
  const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: UserRole[] }) => {
    return allowedRoles.includes(user.role) ? <>{children}</> : <Navigate to="/" replace />;
  };

  return (
    <Router>
      <Layout user={user} onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/inventory" element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
              <Inventory />
            </ProtectedRoute>
          } />

          <Route path="/orders" element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
              <Orders />
            </ProtectedRoute>
          } />

          <Route path="/sales" element={
            <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER, UserRole.SALESPERSON]}>
              <Sales currentUserId={user.id} />
            </ProtectedRoute>
          } />

          <Route path="/users" element={
             <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <UsersPage currentUserId={user.id} />
            </ProtectedRoute>
          } />

          <Route path="/backup" element={
             <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
              <Backup />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
