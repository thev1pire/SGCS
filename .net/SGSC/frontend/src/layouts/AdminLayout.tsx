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
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-zinc-800/90 bg-zinc-900/50 p-4 lg:flex">
        <div>
          <Link to="/" className="flex items-center gap-3 px-2 py-2">
            <img width="88" src="/afm-films.svg" alt="AFM Films" />
            <div>
              <p className="text-sm font-bold text-zinc-100">Portail admin</p>
              <p className="text-[11px] text-amber-400">AFM Films</p>
            </div>
          </Link>

          <nav className="mt-6 space-y-1">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-amber-500 text-white'
                    : 'text-zinc-300 hover:bg-zinc-800/80'
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Tableau de Bord & KPIs
            </NavLink>

            <div className="pt-3 pb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Modules métier
            </div>
            {[
              { path: 'films', label: 'Films & genres', icon: Film },
              { path: 'salles', label: 'Salles & sièges', icon: Monitor },
              { path: 'seances', label: 'Planning séances', icon: Calendar },
              { path: 'reservations', label: 'Réservations', icon: Ticket },
              { path: 'utilisateurs', label: 'Utilisateurs', icon: Users },
              { path: 'tarifs', label: 'Tarifs & promotions', icon: Settings },
            ].map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={`/admin/${path}`} className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${isActive ? 'bg-amber-500 text-white' : 'text-zinc-300 hover:bg-zinc-800/80'}`
              }><Icon className="h-4 w-4" />{label}</NavLink>
            ))}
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

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-800/80 bg-zinc-900/40 px-4 sm:px-8">
          <div>
            <h1 className="text-sm font-semibold text-zinc-100">
              Portail admin
            </h1>
            <p className="hidden text-xs text-zinc-400 sm:block">
              Ventes, salles et séances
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
              <span className="hidden rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300 sm:inline">
                {user.prenom} {user.nom} (Admin)
              </span>
            )}
          </div>
        </header>

        <nav aria-label="Navigation admin mobile" className="flex gap-2 overflow-x-auto border-b border-zinc-800 p-3 lg:hidden">
          <Link className="shrink-0 rounded-lg border border-zinc-700 px-3 py-2 text-xs" to="/admin">Tableau de bord</Link>
          {['films', 'salles', 'seances', 'reservations', 'utilisateurs', 'tarifs'].map((item) => <Link key={item} className="shrink-0 rounded-lg border border-zinc-700 px-3 py-2 text-xs capitalize text-zinc-200" to={`/admin/${item}`}>{item}</Link>)}
        </nav>
        <main className="min-w-0 flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
