import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { PublicLayout } from '../layouts/PublicLayout';
import { CashierLayout } from '../layouts/CashierLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/public/HomePage';
import { LoginPage } from '../pages/public/LoginPage';
import { MyTicketsPage } from '../pages/client/MyTicketsPage';
import { PosBookingPage } from '../pages/cashier/PosBookingPage';
import { DashboardPage } from '../pages/admin/DashboardPage';
import { RoleUtilisateur } from '../types/cinema';

export function AppRoutes() {
  return (
    <Routes>
      {/* Portail Public & Espace Client */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/mes-billets"
          element={
            <ProtectedRoute
              allowedRoles={[RoleUtilisateur.Client, RoleUtilisateur.Admin]}
            >
              <MyTicketsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Espace Caissier — Guichet POS & Scan QR */}
      <Route
        path="/caissier"
        element={
          <ProtectedRoute
            allowedRoles={[RoleUtilisateur.Caissier, RoleUtilisateur.Admin]}
          >
            <CashierLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/caissier/guichet" replace />} />
        <Route path="guichet" element={<PosBookingPage />} />
      </Route>

      {/* Back-Office Administrateur */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[RoleUtilisateur.Admin]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
      </Route>

      {/* Redirection par défaut */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
