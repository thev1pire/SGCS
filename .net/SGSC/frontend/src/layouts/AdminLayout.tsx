import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Film,
  LayoutDashboard,
  LogOut,
  Monitor,
  Settings,
  Ticket,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Session administrateur terminée.');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      {/* Sidebar Back-Office */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-zinc-800/90 bg-zinc-900/50 p-4 lg:flex">
        <div>
          <Link to="/" className="flex items-center gap-3 px-2 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-zinc-950">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-zinc-100">SGSC Back-Office</p>
              <p className="text-[11px] text-amber-400">Administration Cinéma</p>
            </div>
          </Link>

          <nav className="mt-6 space-y-1">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-300 hover:bg-zinc-800/80'
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Tableau de Bord & KPIs
            </NavLink>

            <div className="pt-3 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Modules Métier (Phase 6)
            </div>

            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400">
              <span className="flex items-center gap-2.5">
                <Film className="h-4 w-4 text-zinc-500" />
                Films & Genres
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                CRUD
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400">
              <span className="flex items-center gap-2.5">
                <Monitor className="h-4 w-4 text-zinc-500" />
                Salles & Plans Sièges
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                IMAX
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400">
              <span className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-zinc-500" />
                Planning Séances
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                RG-05
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400">
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4 text-zinc-500" />
                Utilisateurs & Caissiers
              </span>
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                RBAC
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-zinc-400">
              <span className="flex items-center gap-2.5">
                <Settings className="h-4 w-4 text-zinc-500" />
                Tarifs & Codes Promo
              </span>
            </div>
          </nav>
        </div>

        <div className="space-y-2 border-t border-zinc-800 pt-4">
          <Link
            to="/caissier/guichet"
            className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-300"
          >
            <Ticket className="h-3.5 w-3.5 text-amber-400" />
            Ouvrir Guichet POS
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Déconnexion
          </button>
        </div>
      </aside>

      {/* Zone Principale */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 px-4 sm:px-8">
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">
              Direction & Exploitation — SGSC
            </h1>
            <p className="text-xs text-zinc-400">
              Supervision en temps réel des ventes, salles et séances
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              Voir le site public
            </Link>
            {user && (
              <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
                {user.prenom} {user.nom} (Admin)
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
