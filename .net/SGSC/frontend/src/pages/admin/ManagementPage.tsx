import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Film, Monitor, Search, Settings, Users, Ticket, Plus } from 'lucide-react';
import { demoFilms, demoShowDate, demoShowtimes } from '../../data/demoCinema';
import { DEMO_USERS } from '../../context/AuthContext';

type Module = 'films' | 'salles' | 'seances' | 'reservations' | 'utilisateurs' | 'tarifs';
const rooms = [...new Set(demoShowtimes.map(show => show.room))].sort((a,b) => a.localeCompare(b, 'fr', { numeric: true }));
const modules: Record<Module, { title: string; subtitle: string; icon: typeof Film }> = {
  films: { title: 'Films & genres', subtitle: 'Catalogue, classification, bandes-annonces et archivage', icon: Film },
  salles: { title: 'Salles & sièges', subtitle: 'Capacité, projection et plan de salle', icon: Monitor },
  seances: { title: 'Planning des séances', subtitle: 'Programmation et contrôle des conflits horaires', icon: CalendarDays },
  reservations: { title: 'Réservations', subtitle: 'Suivi des ventes en ligne et au guichet', icon: Ticket },
  utilisateurs: { title: 'Utilisateurs', subtitle: 'Comptes clients, caissiers et administrateurs', icon: Users },
  tarifs: { title: 'Tarifs & promotions', subtitle: 'Grilles tarifaires et codes promotionnels', icon: Settings },
};

export function ManagementPage() {
  const { module } = useParams();
  const active = module && Object.keys(modules).includes(module) ? module as Module : null;
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [film, setFilm] = useState('1');
  const [room, setRoom] = useState(rooms[0]);
  const [date, setDate] = useState(demoShowDate());
  const [time, setTime] = useState('18:00');
  const [feedback, setFeedback] = useState('');
  if (!active) return <div className="sg-panel">Module inconnu. <Link className="text-amber-300" to="/admin">Retour au tableau de bord</Link></div>;
  const info = modules[active];
  const Icon = info.icon;
  const createSession = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedFilm = demoFilms.find((item) => String(item.id) === film);
    if (!selectedFilm) return;
    const start = new Date(`${date}T${time}:00`);
    if (Number.isNaN(start.valueOf()) || start <= new Date()) { setFeedback('Choisissez une date et une heure futures.'); return; }
    const end = new Date(start.getTime() + (selectedFilm.dureeMinutes + 20) * 60000);
    const conflict = demoShowtimes.some((show) => {
      if (show.room !== room || date > demoShowDate(6)) return false;
      const existing = new Date(`${date}T${show.start}:00`);
      const existingFilm = demoFilms.find((item) => item.id === show.filmId);
      const existingEnd = new Date(existing.getTime() + ((existingFilm?.dureeMinutes ?? 120) + 20) * 60000);
      return start < existingEnd && end > existing;
    });
    setFeedback(conflict ? 'Conflit détecté : une séance occupe déjà cette salle, nettoyage de 20 minutes compris (RG-05).' : `Créneau compatible jusqu’à ${end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="sg-kicker">Administration · {active}</p><h1 className="sg-heading mt-2 flex items-center gap-3"><Icon className="h-8 w-8 text-amber-400" />{info.title}</h1><p className="mt-2 text-zinc-400">{info.subtitle}</p></div><button type="button" className="sg-button" onClick={() => setCreateOpen((value) => !value)}><Plus size={16} />{createOpen ? 'Fermer' : 'Nouvelle entrée'}</button></div>
      {createOpen && <section className="sg-panel"><h2 className="text-lg font-bold">{active === 'seances' ? 'Vérifier un créneau' : 'Création non disponible'}</h2>
        {active === 'seances' ? <form onSubmit={createSession} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-zinc-300">Film<select className="sg-input mt-1" value={film} onChange={(event) => setFilm(event.target.value)}>{demoFilms.map((item) => <option key={item.id} value={item.id}>{item.titre} · {item.dureeMinutes} min</option>)}</select></label>
          <label className="text-sm text-zinc-300">Salle<select className="sg-input mt-1" value={room} onChange={(event) => setRoom(event.target.value)}>{rooms.map(name => <option key={name}>{name}</option>)}</select></label>
          <label className="text-sm text-zinc-300">Date<input className="sg-input mt-1" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} required /></label>
          <label className="text-sm text-zinc-300">Début<input className="sg-input mt-1" type="time" value={time} onChange={(event) => setTime(event.target.value)} required /></label>
          <div className="sm:col-span-2"><button className="sg-button" type="submit">Vérifier le créneau</button>{feedback && <p role="status" className="mt-3 text-sm text-amber-300">{feedback}</p>}</div>
        </form> : <p className="mt-3 text-sm text-zinc-400">La création de {info.title.toLowerCase()} n’est pas encore disponible.</p>}
      </section>}
      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        <section className="sg-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">Vue d’ensemble</h2><label className="relative"><span className="sr-only">Filtrer la liste</span><Search size={16} className="absolute left-3 top-3 text-zinc-500" /><input className="sg-input pl-9" placeholder="Filtrer cette liste…" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
          <div className="mt-5 space-y-2">
            {(active === 'films' ? demoFilms.map((item) => ({ name: item.titre, detail: `${item.genres?.map((genre) => genre.nom).join(', ')} · ${item.dureeMinutes} min`, status: item.statut })) :
              active === 'salles' ? rooms.map(name => ({ name, detail: '214 places · Standard / VIP / PMR', status: 'Active' })) :
              active === 'seances' ? demoShowtimes.map((item) => ({ name: `${demoFilms.find((f) => f.id === item.filmId)?.titre} · ${item.start}`, detail: `${demoShowDate()} · ${item.room} · ${item.format}`, status: 'Programmée' })) :
              active === 'reservations' ? [{ name: 'RES-2026-000142', detail: '2 places · En ligne · 190 MAD', status: 'Confirmée' }, { name: 'RES-2026-000143', detail: '2 places · Guichet · 140 MAD', status: 'Confirmée' }] :
               active === 'utilisateurs' ? Object.values(DEMO_USERS).map(user => ({ name: `${user.prenom} ${user.nom}`, detail: user.email, status: user.role })) :
              [{ name: 'Normal', detail: '70 MAD · tarif de référence', status: 'Actif' }, { name: 'Étudiant', detail: '-20 %', status: 'Actif' }, { name: 'Enfant', detail: '-35 %', status: 'Actif' }, { name: 'CINE20', detail: '-20 %', status: 'Test' }]
            ).filter((item) => `${item.name} ${item.detail} ${item.status}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())).map((item) => <div key={item.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3"><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-xs text-zinc-400">{item.detail}</p></div><span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-300">{item.status}</span></div>)}
          </div>
        </section>
        <aside className="sg-panel self-start"><h2 className="font-bold">Règles métier</h2><p className="mt-3 text-sm leading-6 text-zinc-400">{active === 'films' ? 'RG-02 : plusieurs genres par film. RG-12 : archiver plutôt que supprimer un film lié à une réservation.' : active === 'salles' ? 'RG-03 : chaque siège est unique par salle, rangée et numéro. RG-12 : archiver les salles liées.' : active === 'seances' ? 'RG-04 : une salle et un film par séance. RG-05 : prévoir 20 minutes entre deux séances.' : active === 'reservations' ? 'RG-06 à RG-10 : éviter la double vente, limiter à 8 places et respecter le délai d’annulation.' : active === 'utilisateurs' ? 'RG-01 : email unique. Accès par rôles Client, Caissier et Admin.' : 'RG-09 : tarif de base, catégorie et supplément VIP déterminent le prix final.'}</p></aside>
      </div>
    </div>
  );
}
