import { Calendar, DollarSign, Ticket, TrendingUp } from 'lucide-react';
import { StatsCard } from '../../components/admin/StatsCard';
import { CanalReservation, StatutReservation } from '../../types/cinema';

const TOP_FILMS_METRICS = [
  { titre: 'Dune : L’Odyssée d’Arrakis', recettes: 48200, taux: 86 },
  { titre: 'Les Ombres de Casablanca', recettes: 31450, taux: 74 },
  { titre: 'Symphonie Nocturne', recettes: 19800, taux: 62 },
];

const RECENT_RESERVATIONS = [
  {
    reference: 'RES-2026-000142',
    client: 'Yassine El Amrani',
    film: 'Dune : L’Odyssée d’Arrakis',
    canal: CanalReservation.EnLigne,
    montant: '190 MAD',
    statut: StatutReservation.Confirmee,
  },
  {
    reference: 'RES-2026-000143',
    client: 'Vente Guichet #201',
    film: 'Les Ombres de Casablanca',
    canal: CanalReservation.Guichet,
    montant: '140 MAD',
    statut: StatutReservation.Confirmee,
  },
  {
    reference: 'RES-2026-000144',
    client: 'Nadia Chraibi',
    film: 'Dune : L’Odyssée d’Arrakis',
    canal: CanalReservation.EnLigne,
    montant: '95 MAD',
    statut: StatutReservation.EnAttente,
  },
];

export function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">
          Tableau de Bord Analytique
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          Indicateurs clés de performance (EF-24 à EF-26) : chiffre d’affaires,
          occupation des salles et réservations en temps réel.
        </p>
      </div>

      {/* 4 Cartes KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Recettes du Jour"
          value="18 450 MAD"
          subtitle="Objectif journalier : 15 000 MAD"
          trend="+14.2%"
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatsCard
          title="Billets Vendus"
          value="246"
          subtitle="68% En ligne • 32% Guichet"
          trend="+9.8%"
          icon={<Ticket className="h-5 w-5" />}
        />
        <StatsCard
          title="Taux de Remplissage"
          value="76.4%"
          subtitle="Moyenne sur 5 salles actives"
          trend="+5.1%"
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatsCard
          title="Séances Programmées"
          value="18"
          subtitle="0 conflit d’horaire (marge +20 min)"
          icon={<Calendar className="h-5 w-5" />}
        />
      </div>

      {/* Top Films & Répartition des Canaux */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6 lg:col-span-2">
          <h3 className="text-sm font-bold text-zinc-100">
            Top Films les Plus Rentables (30 derniers jours)
          </h3>
          <div className="mt-5 space-y-4">
            {TOP_FILMS_METRICS.map((item) => (
              <div key={item.titre}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-200">{item.titre}</span>
                  <span className="text-zinc-400">
                    <strong className="text-amber-300">
                      {item.recettes.toLocaleString('fr-FR')} MAD
                    </strong>{' '}
                    ({item.taux}% remplissage)
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-red-500"
                    style={{ width: `${item.taux}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6">
          <h3 className="text-sm font-bold text-zinc-100">
            Répartition des Canaux de Vente
          </h3>
          <p className="mt-1 text-xs text-zinc-400">
            Comparaison Portail Web vs Guichet POS
          </p>

          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-300">
                  Réservation En Ligne
                </span>
                <span className="font-bold text-amber-400">68%</span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                167 E-Billets QR générés aujourd’hui
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-300">
                  Vente Guichet Physique
                </span>
                <span className="font-bold text-emerald-400">32%</span>
              </div>
              <p className="mt-1 text-[11px] text-zinc-500">
                79 billets imprimés (Espèces / TPE)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Dernières Réservations */}
      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6">
        <h3 className="text-sm font-bold text-zinc-100">
          Dernières Transactions & Réservations
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="pb-3 font-semibold">Référence</th>
                <th className="pb-3 font-semibold">Spectateur / Origine</th>
                <th className="pb-3 font-semibold">Film</th>
                <th className="pb-3 font-semibold">Canal</th>
                <th className="pb-3 font-semibold">Montant</th>
                <th className="pb-3 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70 text-zinc-300">
              {RECENT_RESERVATIONS.map((res) => (
                <tr key={res.reference}>
                  <td className="py-3 font-mono font-semibold text-amber-300">
                    {res.reference}
                  </td>
                  <td className="py-3">{res.client}</td>
                  <td className="py-3">{res.film}</td>
                  <td className="py-3">{res.canal}</td>
                  <td className="py-3 font-semibold">{res.montant}</td>
                  <td className="py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        res.statut === StatutReservation.Confirmee
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {res.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
