import { useState, type FormEvent } from 'react';
import {
  CheckCircle,
  CreditCard,
  DollarSign,
  QrCode,
  Ticket,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { SeatLegend } from '../../components/booking/SeatLegend';
import {
  CategorieTarif,
  EtatSiegeSeance,
  ModePaiement,
  TypeSiege,
} from '../../types/cinema';

interface PosSeat {
  code: string;
  type: TypeSiege;
  etat: EtatSiegeSeance;
}

const INITIAL_POS_SEATS: PosSeat[] = [
  { code: 'A-01', type: TypeSiege.PMR, etat: EtatSiegeSeance.Libre },
  { code: 'A-02', type: TypeSiege.PMR, etat: EtatSiegeSeance.Libre },
  { code: 'A-03', type: TypeSiege.Standard, etat: EtatSiegeSeance.Occupe },
  { code: 'A-04', type: TypeSiege.Standard, etat: EtatSiegeSeance.Occupe },
  { code: 'A-05', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'A-06', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'B-01', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'B-02', type: TypeSiege.Standard, etat: EtatSiegeSeance.Verrouille },
  { code: 'B-03', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'B-04', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'B-05', type: TypeSiege.Standard, etat: EtatSiegeSeance.Occupe },
  { code: 'B-06', type: TypeSiege.Standard, etat: EtatSiegeSeance.Libre },
  { code: 'C-01', type: TypeSiege.VIP, etat: EtatSiegeSeance.Libre },
  { code: 'C-02', type: TypeSiege.VIP, etat: EtatSiegeSeance.Libre },
  { code: 'C-03', type: TypeSiege.VIP, etat: EtatSiegeSeance.Occupe },
  { code: 'C-04', type: TypeSiege.VIP, etat: EtatSiegeSeance.Occupe },
  { code: 'C-05', type: TypeSiege.VIP, etat: EtatSiegeSeance.Libre },
  { code: 'C-06', type: TypeSiege.VIP, etat: EtatSiegeSeance.Libre },
];

const TARIF_PRICES: Record<CategorieTarif, number> = {
  Normal: 70,
  Etudiant: 56,
  Enfant: 45,
  VIP: 95,
};

export function PosBookingPage() {
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['B-03']);
  const [tarif, setTarif] = useState<CategorieTarif>(CategorieTarif.Normal);
  const [modePaiement, setModePaiement] = useState<ModePaiement>(
    ModePaiement.Especes,
  );
  const [qrInput, setQrInput] = useState('');
  const [scanResult, setScanResult] = useState<'valid' | 'invalid' | null>(null);

  const toggleSeat = (seat: PosSeat) => {
    if (seat.etat !== EtatSiegeSeance.Libre) return;
    setSelectedSeats((prev) =>
      prev.includes(seat.code)
        ? prev.filter((c) => c !== seat.code)
        : [...prev, seat.code],
    );
  };

  const totalAmount = selectedSeats.reduce((sum, code) => {
    const seat = INITIAL_POS_SEATS.find((s) => s.code === code);
    const vipSupplement =
      seat?.type === TypeSiege.VIP && tarif !== CategorieTarif.VIP ? 25 : 0;
    return sum + TARIF_PRICES[tarif] + vipSupplement;
  }, 0);

  const handleIssueTicket = () => {
    if (selectedSeats.length === 0) {
      toast.error('Sélectionnez au moins un siège libre.');
      return;
    }
    toast.success(
      `Billet guichet émis (${selectedSeats.join(', ')}) — ${totalAmount} MAD (${modePaiement})`,
    );
    setSelectedSeats([]);
  };

  const handleValidateQr = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    if (qrInput.trim().toUpperCase().startsWith('SGSC-QR-')) {
      setScanResult('valid');
      toast.success('ACCÈS VALIDÉ — Billet authentique.');
    } else {
      setScanResult('invalid');
      toast.error('BILLET INVALIDE ou déjà utilisé.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Plan de Salle Rapide Guichet */}
        <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-lg font-bold text-zinc-100">
                Vente Rapide Guichet — Plan de Salle Temps Réel
              </h1>
              <p className="text-xs text-zinc-400">
                Séance active : Dune : L’Odyssée d’Arrakis • 21:30 • Salle 1 IMAX
              </p>
            </div>
            <span className="rounded-lg bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              Prix de base : 70 MAD
            </span>
          </div>

          {/* Écran de projection */}
          <div className="pt-2">
            <div className="mx-auto h-2 w-3/4 rounded-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent shadow-[0_6px_20px_rgba(245,158,11,0.35)]" />
            <p className="mt-1.5 text-center text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Écran IMAX Laser
            </p>
          </div>

          {/* Grille Sièges */}
          <div className="mx-auto grid max-w-md grid-cols-6 gap-2.5 py-4">
            {INITIAL_POS_SEATS.map((seat) => {
              const isSelected = selectedSeats.includes(seat.code);
              let seatStyle =
                'border-zinc-700 bg-zinc-800 text-zinc-200 hover:border-amber-400';
              if (seat.etat === EtatSiegeSeance.Occupe) {
                seatStyle =
                  'cursor-not-allowed border-zinc-800 bg-zinc-900 text-zinc-600 opacity-50';
              } else if (seat.etat === EtatSiegeSeance.Verrouille) {
                seatStyle =
                  'cursor-not-allowed border-orange-500/50 bg-orange-500/20 text-orange-300';
              } else if (isSelected) {
                seatStyle =
                  'border-emerald-400 bg-emerald-500 font-bold text-zinc-950';
              } else if (seat.type === TypeSiege.VIP) {
                seatStyle =
                  'border-amber-500/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25';
              } else if (seat.type === TypeSiege.PMR) {
                seatStyle =
                  'border-sky-500/60 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25';
              }

              return (
                <button
                  key={seat.code}
                  type="button"
                  onClick={() => toggleSeat(seat)}
                  disabled={seat.etat !== EtatSiegeSeance.Libre}
                  className={`rounded-lg border py-2 text-xs transition ${seatStyle}`}
                >
                  {seat.code}
                </button>
              );
            })}
          </div>

          <SeatLegend />
        </div>

        {/* Panneau Encaissement POS + Contrôle Entrée QR */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-100">
              <Ticket className="h-4 w-4 text-amber-400" />
              Encaissement Guichet
            </h2>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <span className="text-zinc-400">Sièges sélectionnés :</span>
                <p className="mt-1 font-semibold text-zinc-100">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Aucun'}
                </p>
              </div>

              <div>
                <label className="block text-zinc-400">Catégorie tarifaire</label>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {(
                    [
                      CategorieTarif.Normal,
                      CategorieTarif.Etudiant,
                      CategorieTarif.Enfant,
                      CategorieTarif.VIP,
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTarif(cat)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        tarif === cat
                          ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                      }`}
                    >
                      {cat} ({TARIF_PRICES[cat]} MAD)
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-zinc-400">Mode d’encaissement</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModePaiement(ModePaiement.Especes)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 font-semibold ${
                      modePaiement === ModePaiement.Especes
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                    }`}
                  >
                    <DollarSign className="h-3.5 w-3.5" />
                    Espèces
                  </button>
                  <button
                    type="button"
                    onClick={() => setModePaiement(ModePaiement.TPE)}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 font-semibold ${
                      modePaiement === ModePaiement.TPE
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Carte TPE
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800 pt-3 text-sm">
                <span className="font-medium text-zinc-300">Total à encaisser</span>
                <span className="text-lg font-extrabold text-amber-400">
                  {totalAmount} MAD
                </span>
              </div>

              <button
                type="button"
                onClick={handleIssueTicket}
                className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                Encaisser & Imprimer Billet QR
              </button>
            </div>
          </div>

          {/* Contrôle d'Entrée QR Code (EF-23) */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-100">
              <QrCode className="h-4 w-4 text-emerald-400" />
              Contrôle d’Entrée (Scan QR)
            </h2>
            <form onSubmit={handleValidateQr} className="mt-3 space-y-2.5">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Ex: SGSC-QR-2026-000142-9F3A"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                Vérifier & Valider l’Entrée
              </button>
            </form>

            {scanResult === 'valid' && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-300">
                <CheckCircle className="h-4 w-4 shrink-0" />
                ACCÈS VALIDÉ — Salle 1 IMAX (Siège C-07)
              </div>
            )}
            {scanResult === 'invalid' && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/15 p-3 text-xs font-semibold text-red-300">
                <XCircle className="h-4 w-4 shrink-0" />
                BILLET REFUSÉ — Code inconnu ou déjà scanné
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
