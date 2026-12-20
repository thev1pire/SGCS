import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Film, LayoutDashboard, LogIn, QrCode, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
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
    if (requestedPath && requestedPath !== '/login') {
      navigate(requestedPath, { replace: true });
      return;
    }
    if (role === RoleUtilisateur.Admin) {
      navigate('/admin', { replace: true });
    } else if (role === RoleUtilisateur.Caissier) {
      navigate('/caissier/guichet', { replace: true });
    } else {
      navigate('/mes-billets', { replace: true });
    }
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
    } catch {
      toast.error(
        'Connexion API échouée. Vérifiez vos identifiants ou utilisez un profil Démo ci-dessous.',
      );
    }
  };

  const handleDemoLogin = (role: RoleUtilisateur) => {
    const demoUser = loginDemo(role);
    toast.success(`Session démo activée : ${demoUser.prenom} (${demoUser.role})`);
    redirectByRole(role);
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 text-zinc-950 shadow-lg shadow-amber-500/20">
            <Film className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-100">
            Connexion à SGSC Cinéma
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Authentification JWT sécurisée (Client, Caissier, Administrateur)
          </p>
        </div>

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
              placeholder="exemple@sgsc.ma"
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
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-zinc-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {isLoading ? 'Connexion en cours...' : 'Se connecter'}
          </button>
        </form>

        {/* Accès rapide de démonstration pour tester immédiatement les 3 rôles */}
        <div className="mt-7 border-t border-zinc-800 pt-5">
          <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Accès Rapide Démo (Test des Rôles RBAC)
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
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
            >
              <QrCode className="h-4 w-4 text-emerald-400" />
              Caissier
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin(RoleUtilisateur.Admin)}
              className="flex flex-col items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs font-medium text-zinc-200 transition hover:border-sky-500/50 hover:text-sky-300"
            >
              <LayoutDashboard className="h-4 w-4 text-sky-400" />
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
