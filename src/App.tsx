import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { DishesPage } from './pages/DishesPage';
import { SoldOutPage } from './pages/SoldOutPage';
import { TimedPage } from './pages/TimedPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { CostCardsPage } from './pages/CostCardsPage';
import { MainLayout } from './components/layout/MainLayout';
import { useAppStore } from './stores/useAppStore';
import { useEffect } from 'react';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, user, checkAuth } = useAppStore();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      checkAuth();
    }
  }, []);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dishes" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dishes" replace />} />
        <Route path="dishes" element={<DishesPage />} />
        <Route path="sold-out" element={<SoldOutPage />} />
        <Route path="timed" element={
          <ProtectedRoute allowedRoles={['manager']}>
            <TimedPage />
          </ProtectedRoute>
        } />
        <Route path="statistics" element={
          <ProtectedRoute allowedRoles={['manager']}>
            <StatisticsPage />
          </ProtectedRoute>
        } />
        <Route path="cost-cards" element={
          <ProtectedRoute allowedRoles={['manager']}>
            <CostCardsPage />
          </ProtectedRoute>
        } />
      </Route>

      <Route path="*" element={<Navigate to="/dishes" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
