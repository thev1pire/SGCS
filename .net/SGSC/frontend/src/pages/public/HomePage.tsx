import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Film as FilmIcon,
  LayoutDashboard,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { API_BASE_URL, checkApiHealth } from '../../api/axiosClient';
import { MovieCard } from '../../components/movies/MovieCard';
import { StatutFilm, type ApiHealthResponse, type Film } from '../../types/cinema';

const SAMPLE_FILMS: Array<{
  film: Film;
  horaires: string[];
  formatBadge: string;
}> = [
  {
    film: {
      id: 1,
      titre: 'Dune : L’Odyssée d’Arrakis',
      synopsis:
        'Au cœur du désert d’Arrakis, une lutte épique pour la maîtrise de l’Épice bouleverse le destin des grandes maisons galactiques.',
      dureeMinutes: 166,
      dateSortie: '2026-03-18',
      realisateur: 'Denis Villeneuve',
      acteurs: 'Timothée Chalamet, Zendaya, Javier Bardem',
      afficheUrl: '',
      classificationAge: 'TP',
      statut: StatutFilm.Affiche,
      estActif: true,
      noteMoyenne: 4.8,
      genres: [
        { id: 1, nom: 'Sci-Fi' },
        { id: 2, nom: 'Aventure' },
      ],
    },
    horaires: ['15:30', '18:45', '21:30'],
    formatBadge: 'IMAX • VOSTFR',
  },
  {
    film: {
      id: 2,
      titre: 'Les Ombres de Casablanca',
      synopsis:
        'Un architecte et une journaliste remontent la piste d’une archive secrète dissimulée dans un ancien cinéma Art Déco de Casablanca.',
      dureeMinutes: 128,
      dateSortie: '2026-04-02',
      realisateur: 'Nabil Ayouch',
      acteurs: 'Anas El Baz, Sarah Perles',
      afficheUrl: '',
      classificationAge: '+12',
      statut: StatutFilm.Affiche,
      estActif: true,
      noteMoyenne: 4.5,
      genres: [
        { id: 3, nom: 'Thriller' },
        { id: 4, nom: 'Drame' },
      ],
    },
    horaires: ['16:00', '19:15', '22:00'],
    formatBadge: 'Dolby Atmos • VF',
  },
  {
    film: {
      id: 3,
      titre: 'Horizon Quantique 3D',
      synopsis:
        'Une équipe d’astrophysiciens franchit une anomalie gravitationnelle aux confins de Saturne pour sauver la station orbitale.',
      dureeMinutes: 142,
      dateSortie: '2026-05-20',
      realisateur: 'Christopher Nolan',
      acteurs: 'Cillian Murphy, Florence Pugh',
      afficheUrl: '',
      classificationAge: 'TP',
      statut: StatutFilm.Prochainement,
      estActif: true,
      noteMoyenne: 4.7,
      genres: [
        { id: 1, nom: 'Sci-Fi' },
        { id: 5, nom: 'Action' },
      ],
    },
    horaires: [],
    formatBadge: '3D • Prochainement',
  },
];

type HealthState = 'checking' | 'online' | 'offline';

export function HomePage() {
  const [healthState, setHealthState] = useState<HealthState>('checking');
  const [healthData, setHealthData] = useState<ApiHealthResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<string>('ALL');

  const verifyBackend = useCallback(async () => {
    setHealthState('checking');
    try {
      const data = await checkApiHealth();
      setHealthData(data);
      setHealthState('online');
    } catch {
      setHealthData(null);
      setHealthState('offline');
    }
  }, []);

  useEffect(() => {
    void verifyBackend();
  }, [verifyBackend]);

  const filteredMovies = useMemo(() => {
    return SAMPLE_FILMS.filter(({ film, formatBadge }) => {
      const matchesQuery =
        !searchQuery.trim() ||
        film.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        film.realisateur.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFormat =
        selectedFormat === 'ALL' ||
        formatBadge.toUpperCase().includes(selectedFormat);
      return matchesQuery && matchesFormat;
    });
  }, [searchQuery, selectedFormat]);

  return (
    <div className="bg-zinc-950">
      {/* Bannière Hero Cinéma + Badge Live /api/health */}
      <section className="relative overflow-hidden border-b border-zinc-800/80 bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(245,158,11,0.14),_transparent_55%)]" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          {/* Barre de statut API Backend .NET */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 px-4 py-2.5 backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {healthState === 'checking' && (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-amber-400" />
                  <span className="font-medium text-zinc-300">
                    Vérification de l’API .NET ({API_BASE_URL}/health)...
                  </span>
                </>
              )}

              {healthState === 'online' && (
                <>
                  <CheckCircle className="h-4 w-4 text-emerald-400" />
                  <span className="font-semibold text-emerald-300">
                    API .NET Connectée
                  </span>
                  <span className="text-zinc-400">
                    Service :{' '}
                    <code className="text-zinc-200">
                      {healthData?.service ?? 'SGSC.Api'}
                    </code>{' '}
                    ({healthData?.status ?? 'Healthy'})
                  </span>
                </>
              )}

              {healthState === 'offline' && (
                <>
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  <span className="font-semibold text-amber-300">
                    API .NET non détectée ({API_BASE_URL}/health)
                  </span>
                  <span className="hidden text-zinc-400 sm:inline">
                    — Mode aperçu actif (démarrez SGSC.Api sur le port 5150)
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => void verifyBackend()}
              disabled={healthState === 'checking'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/90 px-3 py-1 text-xs font-medium text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${healthState === 'checking' ? 'animate-spin' : ''}`}
              />
              Tester /api/health
            </button>
          </div>

          {/* Contenu Hero */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Expérience IMAX Laser • Dolby Atmos • E-Billet QR Instantané
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-5xl">
              Réservez vos fauteuils de cinéma{' '}
              <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
                en temps réel
              </span>
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Consultez les séances à l’affiche, choisissez vos places exactes sur le
              plan interactif de la salle (Standard, VIP, PMR) et accédez directement
              à la projection grâce à votre E-Billet muni d’un QR Code sécurisé.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalogue"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                <Ticket className="h-4 w-4" />
                Voir les Séances du Jour
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/90 px-5 py-3 text-sm font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
              >
                Accéder aux Espaces (Client / POS / Admin)
                <ChevronRight className="h-4 w-4 text-amber-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Catalogue & Filtres Rapides */}
      <section id="catalogue" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-zinc-100 sm:text-2xl">
              <FilmIcon className="h-5 w-5 text-amber-400" />
              Programmation & Prochaines Sorties
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Cliquez sur un créneau horaire pour réserver vos sièges (verrouillage
              garanti 10 minutes).
            </p>
          </div>

          {/* Recherche & Filtres Format */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un film..."
                className="rounded-xl border border-zinc-800 bg-zinc-900 py-2 pr-3 pl-9 text-xs text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            {['ALL', 'IMAX', '3D', 'VF', 'VOSTFR'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setSelectedFormat(fmt)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  selectedFormat === fmt
                    ? 'bg-amber-500 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {fmt === 'ALL' ? 'Tous' : fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredMovies.map(({ film, horaires, formatBadge }) => (
            <MovieCard
              key={film.id}
              film={film}
              horaires={horaires}
              formatBadge={formatBadge}
            />
          ))}
        </div>
      </section>

      {/* Accès Rapide aux 3 Espaces Métier SGSC */}
      <section className="border-t border-zinc-900 bg-zinc-900/30 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-zinc-100">
            Architecture Multi-Acteurs SGSC
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Trois interfaces dédiées protégées par contrôle d’accès basé sur les rôles
            (JWT + ProtectedRoute).
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              to="/mes-billets"
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-amber-500/40"
            >
              <Ticket className="h-6 w-6 text-amber-400" />
              <h3 className="mt-3 text-sm font-bold text-zinc-100 group-hover:text-amber-300">
                1. Espace Client — Mes E-Billets
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400">
                Sélection jusqu’à 8 sièges, paiement en ligne, téléchargement PDF à QR
                Code et annulation jusqu’à 2h avant la séance.
              </p>
            </Link>

            <Link
              to="/caissier/guichet"
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-amber-500/40"
            >
              <QrCode className="h-6 w-6 text-emerald-400" />
              <h3 className="mt-3 text-sm font-bold text-zinc-100 group-hover:text-emerald-300">
                2. Espace Caissier — Guichet POS & Scan
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400">
                Vente rapide sur place (Espèces / TPE), visualisation du remplissage
                des salles et validation des QR Codes à l’entrée.
              </p>
            </Link>

            <Link
              to="/admin"
              className="group rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 transition hover:border-amber-500/40"
            >
              <LayoutDashboard className="h-6 w-6 text-sky-400" />
              <h3 className="mt-3 text-sm font-bold text-zinc-100 group-hover:text-sky-300">
                3. Back-Office Administrateur
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400">
                Gestion du catalogue films, configuration des salles/sièges, planning
                anti-chevauchement (+20 min) et KPIs financiers.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
