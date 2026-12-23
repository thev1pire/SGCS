import type { ReactNode } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { getDefaultRouteForRole, useAuth } from '../../context/AuthContext';
import { RoleUtilisateur } from '../../types/cinema';

interface ProtectedRouteProps {
  allowedRoles?: RoleUtilisateur[];
  children?: ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user, hasRole, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          <p className="text-xs text-zinc-400">Vérification de votre session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
    const homeRoute = user ? getDefaultRouteForRole(user.role) : '/';
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
          <Shield className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-zinc-100">
          Accès Restreint (RBAC)
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Votre profil actuel (<strong className="text-amber-400">{user?.role}</strong>) ne
          dispose pas des autorisations requises ({allowedRoles.join(', ')}) pour
          accéder à cet espace.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to={homeRoute}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
          >
            Retour à mon espace
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            Changer de compte
          </button>
        </div>
      </div>
    );
  }

  return children ? <>{children}</> : <Outlet />;
}

export function WebsiteRouteGuard() {
  const { user } = useAuth();
  if (user && user.role !== RoleUtilisateur.Client) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }
  return <Outlet />;
}

export function GuestOnlyRoute({ children }: { children?: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }
  return children ? <>{children}</> : <Outlet />;
}
