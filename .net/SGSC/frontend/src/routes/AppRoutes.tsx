import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { PublicLayout } from '../layouts/PublicLayout';
import { CashierLayout } from '../layouts/CashierLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { HomePage } from '../pages/public/HomePage';
import { LoginPage } from '../pages/public/LoginPage';
import { MyTicketsPage } from '../pages/client/MyTicketsPage';
import { PosBookingPage } from '../pages/cashier/PosBookingPage';
import { DashboardPage } from '../pages/admin/DashboardPage';
import { ManagementPage } from '../pages/admin/ManagementPage';
import { FilmDetailPage } from '../pages/public/FilmDetailPage';
import { ReservationPage } from '../pages/client/ReservationPage';
import { ProfilePage } from '../pages/client/ProfilePage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { Catalogue } from '../components/movies/Catalogue';
import { RoleUtilisateur } from '../types/cinema';

export function AppRoutes() {
  const { search, pathname } = useLocation();
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/films" element={<Catalogue key={search} mode="films" />} />
        <Route path="/seances" element={<Catalogue mode="schedule" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
        <Route path="/films/:filmId" element={<FilmDetailPage />} />
        <Route path="/reservation/:seanceId" element={<ReservationPage />} />
        <Route path="/profil" element={<ProtectedRoute allowedRoles={[RoleUtilisateur.Client, RoleUtilisateur.Admin]}><ProfilePage /></ProtectedRoute>} />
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

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[RoleUtilisateur.Admin]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path=":module" element={<ManagementPage key={pathname} />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
