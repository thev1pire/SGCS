import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { LayoutDashboard, LogIn, QrCode, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  canRoleAccessPath,
  getDefaultRouteForRole,
  useAuth,
} from '../../context/AuthContext';
import { RoleUtilisateur } from '../../types/cinema';

interface LocationState {
  from?: {
    pathname?: string;
  };
}

export function LoginPage() {
  const { login, loginDemo, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');

  const state = location.state as LocationState | null;

  const redirectByRole = (role: RoleUtilisateur) => {
    const requestedPath = state?.from?.pathname;
    if (
      requestedPath &&
      requestedPath !== '/login' &&
      requestedPath !== '/inscription' &&
      canRoleAccessPath(role, requestedPath)
    ) {
      navigate(requestedPath, { replace: true });
      return;
    }
    navigate(getDefaultRouteForRole(role), { replace: true });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !motDePasse.trim()) {
      toast.error('Veuillez renseigner votre email et votre mot de passe.');
      return;
    }

    try {
      const authenticatedUser = await login(email.trim(), motDePasse);
      toast.success(`Bienvenue, ${authenticatedUser.prenom} !`);
      redirectByRole(authenticatedUser.role);
    } catch (error) {
      const apiMessage = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(
        apiMessage ||
          'Connexion impossible. Vérifiez vos identifiants ou choisissez un profil de test.',
      );
    }
  };

  const handleDemoLogin = (role: RoleUtilisateur) => {
    const demoUser = loginDemo(role);
    toast.success(`Bienvenue, ${demoUser.prenom} !`);
    redirectByRole(role);
  };

  return (
    <div className="login-scene">
      <div className="wrap">
        <section className="max-w-sm">
        <h1 className="sg-heading">Connexion</h1>
        <p className="mt-2 text-sm text-zinc-300">Accédez à votre espace AFM Films.</p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-zinc-300"
            >
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nom@exemple.com"
              className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="motDePasse"
              className="block text-xs font-medium text-zinc-300"
            >
              Mot de passe
            </label>
            <input
              id="motDePasse"
              type="password"
              autoComplete="current-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="action w-full"
          >
            <LogIn className="h-4 w-4" />
            {isLoading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">Nouveau spectateur ? <Link to="/inscription" className="font-semibold text-amber-300 hover:underline">Créer un compte</Link></p>
        <div className="mt-7 border-t border-zinc-800 pt-5">
          <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Accès de test
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin(RoleUtilisateur.Client)}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-300"
            >
              <Ticket className="h-4 w-4 text-amber-400" />
              Client
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin(RoleUtilisateur.Caissier)}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-300"
            >
              <QrCode className="h-4 w-4 text-amber-400" />
              Caissier
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin(RoleUtilisateur.Admin)}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-300"
            >
              <LayoutDashboard className="h-4 w-4 text-amber-400" />
              Admin
            </button>
          </div>
        </div>
        </section>
      </div>
    </div>
  );
}
