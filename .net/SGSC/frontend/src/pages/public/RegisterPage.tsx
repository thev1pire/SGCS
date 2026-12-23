import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import toast from 'react-hot-toast';
import { getDefaultRouteForRole, useAuth } from '../../context/AuthContext';
import { RoleUtilisateur } from '../../types/cinema';

const ROLE_OPTIONS: { value: RoleUtilisateur; label: string; description: string }[] = [
  {
    value: RoleUtilisateur.Client,
    label: 'Client — Site web public & réservation',
    description: 'Accès uniquement au site web (films, séances, réservation, mes billets).',
  },
  {
    value: RoleUtilisateur.Caissier,
    label: 'Caissier — Espace caisse (Guichet POS)',
    description: 'Accès uniquement à l’espace caisse (/caissier/guichet).',
  },
  {
    value: RoleUtilisateur.Admin,
    label: 'Admin — Tableau de bord administrateur',
    description: 'Accès uniquement au tableau de bord admin (/admin).',
  },
];

export function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [role, setRole] = useState<RoleUtilisateur>(RoleUtilisateur.Client);
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmationMotDePasse, setConfirmationMotDePasse] = useState('');
  const [error, setError] = useState('');

  const selectedRole = ROLE_OPTIONS.find((item) => item.value === role) ?? ROLE_OPTIONS[0];

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (motDePasse.length < 8 || motDePasse !== confirmationMotDePasse) {
      setError('Utilisez au moins 8 caractères et confirmez le même mot de passe.');
      return;
    }

    setError('');
    try {
      const createdUser = await register({
        prenom: prenom.trim(),
        nom: nom.trim(),
        email: email.trim(),
        telephone: telephone.trim(),
        motDePasse,
        confirmationMotDePasse,
        role,
      });
      toast.success(`Compte ${createdUser.role} créé ! Bienvenue, ${createdUser.prenom}.`);
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } catch (err) {
      const message = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      const fallback = message || 'Inscription impossible. Veuillez vérifier vos informations.';
      setError(fallback);
      toast.error(fallback);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6 px-4 py-12">
      <div>
        <p className="sg-kicker">Inscription</p>
        <h1 className="sg-heading mt-2">Créer un compte</h1>
        <p className="mt-2 text-zinc-400">
          Choisissez votre rôle pour accéder à votre espace dédié.
        </p>
      </div>
      <form className="sg-panel grid gap-4 sm:grid-cols-2" onSubmit={(e) => void submit(e)}>
        <div>
          <label className="sg-label" htmlFor="register-first">Prénom</label>
          <input
            id="register-first"
            name="prenom"
            className="sg-input"
            autoComplete="given-name"
            value={prenom}
            onChange={(event) => setPrenom(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="sg-label" htmlFor="register-last">Nom</label>
          <input
            id="register-last"
            name="nom"
            className="sg-input"
            autoComplete="family-name"
            value={nom}
            onChange={(event) => setNom(event.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className="sg-label" htmlFor="register-email">E-mail</label>
          <input
            id="register-email"
            name="email"
            type="email"
            className="sg-input"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className="sg-label" htmlFor="register-phone">Téléphone</label>
          <input
            id="register-phone"
            name="telephone"
            type="tel"
            className="sg-input"
            autoComplete="tel"
            value={telephone}
            onChange={(event) => setTelephone(event.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <label className="sg-label" htmlFor="register-role">Rôle</label>
          <select
            id="register-role"
            name="role"
            className="sg-input"
            value={role}
            onChange={(event) => setRole(event.target.value as RoleUtilisateur)}
            required
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-zinc-400">{selectedRole.description}</p>
        </div>
        <div>
          <label className="sg-label" htmlFor="register-password">Mot de passe</label>
          <input
            id="register-password"
            type="password"
            className="sg-input"
            autoComplete="new-password"
            minLength={8}
            value={motDePasse}
            onChange={(event) => setMotDePasse(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="sg-label" htmlFor="register-confirm">Confirmer</label>
          <input
            id="register-confirm"
            type="password"
            className="sg-input"
            autoComplete="new-password"
            value={confirmationMotDePasse}
            onChange={(event) => setConfirmationMotDePasse(event.target.value)}
            required
          />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={isLoading} className="sg-button w-full">
            {isLoading ? 'Création en cours...' : 'Créer mon compte'}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
        </div>
      </form>
      <p className="text-sm text-zinc-400">
        Déjà inscrit ? <Link className="text-amber-300 hover:underline" to="/login">Se connecter</Link>
      </p>
    </div>
  );
}
