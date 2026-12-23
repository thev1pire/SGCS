import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ProfilePage() {
  const { user } = useAuth();
  const [firstName, setFirstName] = useState(user?.prenom ?? '');
  const [lastName, setLastName] = useState(user?.nom ?? '');
  const [phone, setPhone] = useState(user?.telephone ?? '');
  const [preview, setPreview] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setPreview(true); };
  return <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
    <div><p className="sg-kicker">Espace spectateur</p><h1 className="sg-heading mt-2 flex items-center gap-3"><UserRound className="text-amber-400" />Mon profil</h1><p className="mt-2 text-zinc-400">Coordonnées et préférences du compte.</p></div>
    <form className="sg-panel grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      <div><label htmlFor="first-name" className="sg-label">Prénom</label><input id="first-name" className="sg-input" required value={firstName} onChange={(event) => setFirstName(event.target.value)} /></div>
      <div><label htmlFor="last-name" className="sg-label">Nom</label><input id="last-name" className="sg-input" required value={lastName} onChange={(event) => setLastName(event.target.value)} /></div>
      <div><label htmlFor="email-profile" className="sg-label">Adresse e-mail</label><input id="email-profile" className="sg-input" value={user?.email ?? ''} disabled /><p className="mt-1 text-xs text-zinc-500">Adresse gérée par le compte.</p></div>
      <div><label htmlFor="phone-profile" className="sg-label">Téléphone</label><input id="phone-profile" className="sg-input" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} /></div>
      <div className="sm:col-span-2"><button type="submit" className="sg-button">Vérifier les modifications</button>{preview && <p role="status" className="mt-3 text-sm text-amber-300">Enregistrement indisponible pour le moment.</p>}</div>
    </form>
    <Link to="/mes-billets" className="text-sm text-amber-300 hover:underline">Retour à mes billets →</Link>
  </div>;
}
