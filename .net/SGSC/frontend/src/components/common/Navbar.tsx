import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Film,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  QrCode,
  Ticket,
  User,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, isClient, isCaissier, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Vous êtes déconnecté.');
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-amber-500/15 text-amber-400'
        : 'text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo SGSC */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-zinc-950 shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-105">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-zinc-100">
              SGSC <span className="text-amber-400">Cinéma</span>
            </span>
            <p className="hidden text-[11px] text-zinc-400 sm:block">
              Billetterie & Salles IMAX / 3D
            </p>
          </div>
        </Link>

        {/* Navigation Desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Film className="h-4 w-4" />
            À l’Affiche
          </NavLink>

          {(isClient || isAdmin) && (
            <NavLink to="/mes-billets" className={navLinkClass}>
              <Ticket className="h-4 w-4" />
              Mes E-Billets
            </NavLink>
          )}

          {(isCaissier || isAdmin) && (
            <NavLink to="/caissier/guichet" className={navLinkClass}>
              <QrCode className="h-4 w-4" />
              Guichet POS
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4" />
              Back-Office
            </NavLink>
          )}
        </nav>

        {/* Zone Utilisateur Desktop */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5">
                <User className="h-3.5 w-3.5 text-amber-400" />
                <span className="text-xs font-medium text-zinc-200">
                  {user.prenom} {user.nom}
                </span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Déconnexion
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400"
            >
              <LogIn className="h-4 w-4" />
              Connexion
            </Link>
          )}
        </div>

        {/* Bouton Menu Mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 md:hidden"
          aria-label="Ouvrir le menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink
              to="/"
              end
              className={navLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Film className="h-4 w-4" />
              À l’Affiche
            </NavLink>

            {(isClient || isAdmin) && (
              <NavLink
                to="/mes-billets"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Ticket className="h-4 w-4" />
                Mes E-Billets
              </NavLink>
            )}

            {(isCaissier || isAdmin) && (
              <NavLink
                to="/caissier/guichet"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <QrCode className="h-4 w-4" />
                Guichet POS
              </NavLink>
            )}

            {isAdmin && (
              <NavLink
                to="/admin"
                className={navLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <LayoutDashboard className="h-4 w-4" />
                Back-Office
              </NavLink>
            )}

            <div className="mt-2 border-t border-zinc-800 pt-3">
              {isAuthenticated && user ? (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-300">
                    {user.prenom} {user.nom} ({user.role})
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-medium text-red-300"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Déconnexion
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950"
                >
                  <LogIn className="h-4 w-4" />
                  Connexion
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
