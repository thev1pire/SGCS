import { useState } from 'react';
import { Calendar, Clock, Download, QrCode, Ticket, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { CategorieTarif, StatutReservation } from '../../types/cinema';

interface SampleTicketItem {
  id: number;
  reference: string;
  filmTitre: string;
  salleNom: string;
  format: string;
  dateSeance: string;
  heureSeance: string;
  sieges: string[];
  categorieTarif: CategorieTarif;
  montantTotal: number;
  statut: StatutReservation;
  codeQR: string;
  isUpcoming: boolean;
}

const INITIAL_TICKETS: SampleTicketItem[] = [
  {
    id: 1,
    reference: 'RES-2026-000142',
    filmTitre: 'Dune : L’Odyssée d’Arrakis',
    salleNom: 'Salle 1 — IMAX Laser',
    format: 'IMAX • VOSTFR',
    dateSeance: 'Samedi 18 Avril 2026',
    heureSeance: '21:30',
    sieges: ['C-07 (VIP)', 'C-08 (VIP)'],
    categorieTarif: CategorieTarif.VIP,
    montantTotal: 190,
    statut: StatutReservation.Confirmee,
    codeQR: 'SGSC-QR-2026-000142-9F3A',
    isUpcoming: true,
  },
  {
    id: 2,
    reference: 'RES-2026-000098',
    filmTitre: 'Les Ombres de Casablanca',
    salleNom: 'Salle 3 — Dolby Atmos',
    format: '2D • VF',
    dateSeance: 'Dimanche 05 Avril 2026',
    heureSeance: '19:15',
    sieges: ['E-11'],
    categorieTarif: CategorieTarif.Etudiant,
    montantTotal: 56,
    statut: StatutReservation.Confirmee,
    codeQR: 'SGSC-QR-2026-000098-4B1C',
    isUpcoming: false,
  },
];

export function MyTicketsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [tickets, setTickets] = useState<SampleTicketItem[]>(INITIAL_TICKETS);

  const visibleTickets = tickets.filter((t) =>
    activeTab === 'upcoming' ? t.isUpcoming : !t.isUpcoming,
  );

  const handleDownloadPdf = (reference: string) => {
    toast.success(`Téléchargement de l’E-Billet PDF (${reference}) prêt pour l’API.`);
  };

  const handleCancelReservation = (id: number, reference: string) => {
    setTickets((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, statut: StatutReservation.Annulee, isUpcoming: false }
          : item,
      ),
    );
    toast.success(`Réservation ${reference} annulée (sièges libérés — RG-10).`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-zinc-100">
            <Ticket className="h-6 w-6 text-amber-400" />
            Mes Réservations & E-Billets
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Espace spectateur de{' '}
            <span className="font-medium text-zinc-200">
              {user?.prenom} {user?.nom}
            </span>{' '}
            — Présentez votre QR Code à l’entrée de la salle.
          </p>
        </div>

        {/* Onglets À venir / Historique */}
        <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === 'upcoming'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Séances à venir
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
              activeTab === 'history'
                ? 'bg-amber-500 text-zinc-950'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Historique
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {visibleTickets.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-10 text-center">
            <Ticket className="mx-auto h-8 w-8 text-zinc-600" />
            <p className="mt-3 text-sm font-medium text-zinc-300">
              Aucun billet dans cet onglet.
            </p>
          </div>
        ) : (
          visibleTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-6 md:flex-row md:items-center"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                    {ticket.reference}
                  </span>
                  <span className="rounded-md border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300">
                    {ticket.format}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      ticket.statut === StatutReservation.Confirmee
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-red-500/15 text-red-300'
                    }`}
                  >
                    {ticket.statut}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-zinc-100">{ticket.filmTitre}</h2>
                <p className="text-xs font-medium text-amber-400">{ticket.salleNom}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                    {ticket.dateSeance}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" />
                    {ticket.heureSeance}
                  </span>
                  <span>
                    Sièges :{' '}
                    <strong className="text-zinc-200">
                      {ticket.sieges.join(', ')}
                    </strong>
                  </span>
                  <span>
                    Total :{' '}
                    <strong className="text-amber-300">
                      {ticket.montantTotal} MAD
                    </strong>
                  </span>
                </div>
              </div>

              {/* Bloc QR Code & Actions */}
              <div className="flex flex-col items-start gap-3 border-t border-zinc-800 pt-4 md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-6">
                <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 py-2.5">
                  <QrCode className="h-8 w-8 text-amber-400" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      Signature QR Unique
                    </p>
                    <code className="text-xs font-semibold text-zinc-200">
                      {ticket.codeQR}
                    </code>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(ticket.reference)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
                  >
                    <Download className="h-3.5 w-3.5" />
                    E-Billet PDF
                  </button>

                  {ticket.isUpcoming &&
                    ticket.statut === StatutReservation.Confirmee && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCancelReservation(ticket.id, ticket.reference)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500/50 hover:text-red-300"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Annuler (&ge; 2h)
                      </button>
                    )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
