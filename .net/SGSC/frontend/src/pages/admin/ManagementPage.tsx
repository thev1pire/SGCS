import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Film, Monitor, Search, Settings, Users, Ticket, Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { demoFilms, demoShowDate, demoShowtimes } from '../../data/demoCinema';
import { DEMO_USERS } from '../../context/AuthContext';

type Module = 'films' | 'salles' | 'seances' | 'reservations' | 'utilisateurs' | 'tarifs';
type AdminRecord = Record<string, string | number | boolean>;

const modules: Record<Module, { title: string; subtitle: string; icon: typeof Film }> = {
  films: { title: 'Films & genres', subtitle: 'Catalogue, classification, bandes-annonces et archivage', icon: Film },
  salles: { title: 'Salles & sièges', subtitle: 'Capacité, projection et plan de salle', icon: Monitor },
  seances: { title: 'Planning des séances', subtitle: 'Programmation et contrôle des conflits horaires', icon: CalendarDays },
  reservations: { title: 'Réservations', subtitle: 'Suivi des ventes en ligne et au guichet', icon: Ticket },
  utilisateurs: { title: 'Utilisateurs', subtitle: 'Comptes clients, caissiers et administrateurs', icon: Users },
  tarifs: { title: 'Tarifs & promotions', subtitle: 'Grilles tarifaires et codes promotionnels', icon: Settings },
};

const INITIAL_USERS: AdminRecord[] = Object.values(DEMO_USERS).map((user) => ({
  id: user.id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  telephone: user.telephone,
  role: user.role,
  estActif: user.estActif,
}));

const INITIAL_FILMS: AdminRecord[] = demoFilms.map((film) => ({
  id: film.id,
  titre: film.titre,
  dureeMinutes: film.dureeMinutes,
  realisateur: film.realisateur,
  classificationAge: film.classificationAge,
  statut: film.statut,
  estActif: film.estActif,
}));

const INITIAL_ROOMS: AdminRecord[] = [...new Set(demoShowtimes.map((show) => show.room))].map((name, index) => ({
  id: index + 1,
  nom: name,
  capacite: 214,
  typeProjection: index % 2 ? 'IMAX' : 'Standard2D',
  estActive: true,
}));

const INITIAL_SHOWS: AdminRecord[] = demoShowtimes.map((show) => ({
  id: show.id,
  filmId: show.filmId,
  salle: show.room,
  date: demoShowDate(),
  heure: show.start,
  format: show.format,
  prixBase: show.basePrice,
  statut: 'Programmee',
}));

const INITIAL_RESERVATIONS: AdminRecord[] = [
  { id: 142, reference: 'RES-2026-000142', utilisateur: 'Yasser YACOUBI', montant: 190, canal: 'En ligne', statut: 'Confirmee' },
  { id: 143, reference: 'RES-2026-000143', utilisateur: 'Issam HANI · Guichet', montant: 140, canal: 'Guichet', statut: 'Confirmee' },
  { id: 144, reference: 'RES-2026-000144', utilisateur: 'Yasser YACOUBI', montant: 95, canal: 'En ligne', statut: 'EnAttente' },
];

const INITIAL_TARIFFS: AdminRecord[] = [
  { id: 1, nom: 'Normal', valeur: 70, unite: 'MAD', estActif: true },
  { id: 2, nom: 'Étudiant', valeur: 20, unite: '%', estActif: true },
  { id: 3, nom: 'Enfant', valeur: 35, unite: '%', estActif: true },
  { id: 4, nom: 'CINE20', valeur: 20, unite: '%', estActif: true },
];

const storageKey = (module: Module) => `sgsc_admin_${module}_v1`;

function readRecords(module: Module): AdminRecord[] {
  try {
    const saved = localStorage.getItem(storageKey(module));
    if (saved) return JSON.parse(saved) as AdminRecord[];
  } catch {
    localStorage.removeItem(storageKey(module));
  }
  return module === 'films' ? INITIAL_FILMS
    : module === 'utilisateurs' ? INITIAL_USERS
    : module === 'salles' ? INITIAL_ROOMS
    : module === 'seances' ? INITIAL_SHOWS
    : module === 'reservations' ? INITIAL_RESERVATIONS
    : INITIAL_TARIFFS;
}

function fieldsFor(module: Module): { key: string; label: string; type?: string; required?: boolean; options?: string[] }[] {
  switch (module) {
    case 'films':
      return [
        { key: 'titre', label: 'Titre', required: true },
        { key: 'dureeMinutes', label: 'Durée (minutes)', type: 'number', required: true },
        { key: 'realisateur', label: 'Réalisateur' },
        { key: 'classificationAge', label: 'Classification' },
        { key: 'statut', label: 'Statut', options: ['Affiche', 'Prochainement', 'Archive'] },
      ];
    case 'utilisateurs':
      return [
        { key: 'prenom', label: 'Prénom', required: true },
        { key: 'nom', label: 'Nom', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'telephone', label: 'Téléphone' },
        { key: 'role', label: 'Rôle', required: true, options: ['Client', 'Caissier', 'Admin'] },
      ];
    case 'salles':
      return [
        { key: 'nom', label: 'Nom', required: true },
        { key: 'capacite', label: 'Capacité', type: 'number', required: true },
        { key: 'typeProjection', label: 'Type de projection', options: ['Standard2D', 'Projection3D', 'IMAX', 'DolbyAtmos'] },
      ];
    case 'seances':
      return [
        { key: 'filmId', label: 'Film', required: true, options: demoFilms.map((film) => String(film.id)) },
        { key: 'salle', label: 'Salle', required: true },
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'heure', label: 'Heure', type: 'time', required: true },
        { key: 'format', label: 'Format', options: ['2D', '3D', 'IMAX', 'IMAX 3D', 'Cinéma 4D'] },
        { key: 'prixBase', label: 'Prix de base', type: 'number', required: true },
      ];
    case 'reservations':
      return [
        { key: 'reference', label: 'Référence', required: true },
        { key: 'utilisateur', label: 'Spectateur', required: true },
        { key: 'montant', label: 'Montant', type: 'number', required: true },
        { key: 'canal', label: 'Canal', options: ['En ligne', 'Guichet'] },
        { key: 'statut', label: 'Statut', options: ['EnAttente', 'Confirmee', 'Annulee', 'Expiree'] },
      ];
    case 'tarifs':
      return [
        { key: 'nom', label: 'Nom', required: true },
        { key: 'valeur', label: 'Valeur', type: 'number', required: true },
        { key: 'unite', label: 'Unité', options: ['MAD', '%'] },
      ];
  }
}

function nextId(records: AdminRecord[]) {
  return Math.max(0, ...records.map((record) => Number(record.id) || 0)) + 1;
}

export function ManagementPage() {
  const { module } = useParams();
  const active = module && Object.keys(modules).includes(module) ? module as Module : null;
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState<AdminRecord>({});
  const [records, setRecords] = useState<AdminRecord[]>(() => active ? readRecords(active) : []);

  useEffect(() => {
    if (active) setRecords(readRecords(active));
    setFormOpen(false);
    setEditingId(null);
    setDraft({});
  }, [active]);

  const visibleRecords = useMemo(() => records.filter((record) =>
    Object.values(record).join(' ').toLocaleLowerCase().includes(query.toLocaleLowerCase())
  ), [records, query]);

  if (!active) return <div className="sg-panel">Module inconnu. <Link className="text-amber-300" to="/admin">Retour au tableau de bord</Link></div>;
  const info = modules[active];
  const Icon = info.icon;

  const persist = (next: AdminRecord[]) => {
    setRecords(next);
    localStorage.setItem(storageKey(active), JSON.stringify(next));
  };

  const openCreate = () => {
    const defaults: AdminRecord = {};
    fieldsFor(active).forEach((field) => {
      defaults[field.key] = field.options?.[0] ?? (field.type === 'number' ? 0 : '');
    });
    setEditingId(null);
    setDraft(defaults);
    setFormOpen(true);
  };

  const openEdit = (record: AdminRecord) => {
    setEditingId(Number(record.id));
    setDraft({ ...record });
    setFormOpen(true);
  };

  const saveRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (active === 'utilisateurs') {
      const email = String(draft.email ?? '').trim().toLowerCase();
      if (records.some((record) => String(record.email).toLowerCase() === email && Number(record.id) !== editingId)) {
        toast.error('Cet email appartient déjà à un utilisateur.');
        return;
      }
    }

    const normalized = Object.fromEntries(Object.entries(draft).map(([key, value]) => {
      const field = fieldsFor(active).find((item) => item.key === key);
      if (field?.type === 'number') return [key, Number(value)];
      if (typeof value === 'string') return [key, value.trim()];
      return [key, value];
    }));

    if (editingId !== null) {
      persist(records.map((record) => Number(record.id) === editingId ? { ...record, ...normalized, id: editingId } : record));
      toast.success('Modification enregistrée.');
    } else {
      persist([{ ...normalized, id: nextId(records), estActif: true }, ...records]);
      toast.success('Nouvelle entrée créée.');
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const deleteRecord = (record: AdminRecord) => {
    if (!window.confirm(`Supprimer « ${displayName(active, record)} » ?`)) return;
    persist(records.filter((item) => Number(item.id) !== Number(record.id)));
    toast.success('Entrée supprimée.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="sg-kicker">Administration · {active}</p>
          <h1 className="sg-heading mt-2 flex items-center gap-3"><Icon className="h-8 w-8 text-amber-400" />{info.title}</h1>
          <p className="mt-2 text-zinc-400">{info.subtitle}</p>
        </div>
        <button type="button" className="sg-button" onClick={openCreate}><Plus size={16} />Nouvelle entrée</button>
      </div>

      {formOpen && (
        <section className="sg-panel">
          <h2 className="text-lg font-bold">{editingId === null ? 'Créer une entrée' : 'Modifier l’entrée'}</h2>
          <form onSubmit={saveRecord} className="mt-5 grid gap-4 sm:grid-cols-2">
            {fieldsFor(active).map((field) => (
              <label key={field.key} className="text-sm text-zinc-300">
                {field.label}
                {field.options ? (
                  <select
                    className="sg-input mt-1"
                    value={String(draft[field.key] ?? field.options[0])}
                    onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                    required={field.required}
                  >
                    {field.options.map((option) => <option key={option} value={option}>{active === 'seances' && field.key === 'filmId'
                      ? demoFilms.find((film) => String(film.id) === option)?.titre ?? option
                      : option}</option>)}
                  </select>
                ) : (
                  <input
                    className="sg-input mt-1"
                    type={field.type ?? 'text'}
                    value={String(draft[field.key] ?? '')}
                    onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))}
                    required={field.required}
                  />
                )}
              </label>
            ))}
            <div className="flex gap-3 sm:col-span-2">
              <button className="sg-button" type="submit">{editingId === null ? 'Créer' : 'Enregistrer'}</button>
              <button className="sg-button-secondary" type="button" onClick={() => setFormOpen(false)}>Annuler</button>
            </div>
          </form>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
        <section className="sg-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold">Vue d’ensemble <span className="ml-2 text-xs text-zinc-500">{visibleRecords.length} entrée(s)</span></h2>
            <label className="relative"><span className="sr-only">Filtrer la liste</span><Search size={16} className="absolute left-3 top-3 text-zinc-500" /><input className="sg-input pl-9" placeholder="Filtrer cette liste…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          </div>
          <div className="mt-5 space-y-2">
            {visibleRecords.map((record) => (
              <div key={String(record.id)} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{displayName(active, record)}</p>
                  <p className="mt-1 break-words text-xs text-zinc-400">{displayDetail(active, record)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs text-amber-300">{displayStatus(record)}</span>
                  <button type="button" className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-amber-500 hover:text-amber-300" onClick={() => openEdit(record)} title="Modifier"><Pencil size={14} /></button>
                  <button type="button" className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-red-500 hover:text-red-300" onClick={() => deleteRecord(record)} title="Supprimer"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
            {visibleRecords.length === 0 && <p className="py-8 text-center text-sm text-zinc-500">Aucun résultat.</p>}
          </div>
        </section>
        <aside className="sg-panel self-start">
          <h2 className="font-bold">Règles métier</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            {active === 'films' ? 'RG-02 : plusieurs genres par film. RG-12 : archiver plutôt que supprimer un film lié à une réservation.'
              : active === 'salles' ? 'RG-03 : chaque siège est unique par salle, rangée et numéro. RG-12 : archiver les salles liées.'
              : active === 'seances' ? 'RG-04 : une salle et un film par séance. RG-05 : prévoir 20 minutes entre deux séances.'
              : active === 'reservations' ? 'RG-06 à RG-10 : éviter la double vente, limiter à 8 places et respecter le délai d’annulation.'
              : active === 'utilisateurs' ? 'RG-01 : email unique. Accès par rôles Client, Caissier et Admin.'
              : 'RG-09 : tarif de base, catégorie et supplément VIP déterminent le prix final.'}
          </p>
        </aside>
      </div>
    </div>
  );
}

function displayName(module: Module, record: AdminRecord) {
  if (module === 'films') return String(record.titre);
  if (module === 'utilisateurs') return `${record.prenom ?? ''} ${record.nom ?? ''}`.trim();
  if (module === 'seances') {
    const film = demoFilms.find((item) => item.id === Number(record.filmId));
    return `${film?.titre ?? 'Séance'} · ${record.heure}`;
  }
  return String(record.nom ?? record.reference ?? record.titre ?? record.id);
}

function displayDetail(module: Module, record: AdminRecord) {
  if (module === 'films') return `${record.realisateur ?? 'Réalisateur inconnu'} · ${record.dureeMinutes} min · ${record.classificationAge ?? 'TP'}`;
  if (module === 'utilisateurs') return `${record.email} · ${record.telephone ?? 'Sans téléphone'}`;
  if (module === 'salles') return `${record.capacite} places · ${record.typeProjection}`;
  if (module === 'seances') return `${record.date} · ${record.salle} · ${record.format} · ${record.prixBase} MAD`;
  if (module === 'reservations') return `${record.utilisateur} · ${record.canal} · ${record.montant} MAD`;
  return `${record.valeur} ${record.unite}`;
}

function displayStatus(record: AdminRecord) {
  if (typeof record.estActif === 'boolean') return record.estActif ? 'Actif' : 'Inactif';
  return String(record.statut ?? record.role ?? 'Actif');
}
