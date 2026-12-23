import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

export function RegisterPage() {
  const [preview, setPreview] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8 || password !== confirmation) {
      setError('Utilisez au moins 8 caractères et confirmez le même mot de passe.');
      setPreview(false);
      return;
    }
    setError('');
    setPreview(true);
  };
  return <div className="mx-auto max-w-xl space-y-6 px-4 py-12">
    <div><p className="sg-kicker">Espace client</p><h1 className="sg-heading mt-2">Créer un compte</h1><p className="mt-2 text-zinc-400">Préparez votre profil pour réserver vos prochaines séances.</p></div>
    <form className="sg-panel grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <div><label className="sg-label" htmlFor="register-first">Prénom</label><input id="register-first" name="prenom" className="sg-input" autoComplete="given-name" required /></div>
      <div><label className="sg-label" htmlFor="register-last">Nom</label><input id="register-last" name="nom" className="sg-input" autoComplete="family-name" required /></div>
      <div className="sm:col-span-2"><label className="sg-label" htmlFor="register-email">E-mail</label><input id="register-email" name="email" type="email" className="sg-input" autoComplete="email" required /></div>
      <div className="sm:col-span-2"><label className="sg-label" htmlFor="register-phone">Téléphone</label><input id="register-phone" name="telephone" type="tel" className="sg-input" autoComplete="tel" required /></div>
      <div><label className="sg-label" htmlFor="register-password">Mot de passe</label><input id="register-password" type="password" className="sg-input" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
      <div><label className="sg-label" htmlFor="register-confirm">Confirmer</label><input id="register-confirm" type="password" className="sg-input" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></div>
      <div className="sm:col-span-2"><button type="submit" className="sg-button w-full">Vérifier le formulaire</button>{error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}{preview && <p role="status" className="mt-3 text-sm text-amber-300">Formulaire valide. Inscription indisponible pour le moment.</p>}</div>
    </form>
    <p className="text-sm text-zinc-400">Déjà inscrit ? <Link className="text-amber-300 hover:underline" to="/login">Se connecter</Link></p>
  </div>;
}
