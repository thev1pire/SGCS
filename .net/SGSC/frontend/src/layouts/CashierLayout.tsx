import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Film, LogOut, QrCode, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export function CashierLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Session guichet fermée.');
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      {/* Barre supérieure Guichet POS */}
      <header className="border-b border-zinc-800 bg-zinc-900/90 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-zinc-950 font-bold">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <span className="text-sm font-bold text-zinc-100">
                  SGSC <span className="text-amber-400">Guichet POS</span>
                </span>
                <p className="text-[11px] text-zinc-400">
                  Vente sur place & Contrôle d’accès QR Code
                </p>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 sm:flex">
              <NavLink
                to="/caissier/guichet"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                  }`
                }
              >
                <QrCode className="h-3.5 w-3.5" />
                Terminal Vente & Scan
              </NavLink>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Film className="h-3.5 w-3.5" />
                Portail Public
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                Caissier : {user.prenom} {user.nom}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-red-500/50 hover:bg-red-500/15 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              Quitter
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
