import { Link } from 'react-router-dom';
import { Film, MapPin, QrCode, Shield } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Identité */}
          <div>
            <div className="flex items-center gap-2.5 text-zinc-100">
              <Film className="h-5 w-5 text-amber-400" />
              <span className="text-base font-bold">
                SGSC — Gestion Salle de Cinéma
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-zinc-400">
              Plateforme web de réservation interactive sur plan de salle en temps
              réel, billetterie électronique à QR Code unique et gestion
              d’exploitation cinématographique (React + ASP.NET Core).
            </p>
          </div>

          {/* Espaces */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Portails Applicatifs
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link to="/" className="transition hover:text-amber-400">
                  Catalogue Films & Programmation IMAX / 3D
                </Link>
              </li>
              <li>
                <Link to="/mes-billets" className="transition hover:text-amber-400">
                  Espace Spectateur — Mes E-Billets QR
                </Link>
              </li>
              <li>
                <Link
                  to="/caissier/guichet"
                  className="transition hover:text-amber-400"
                >
                  Espace Caissier — Guichet POS & Scan Entrée
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-amber-400">
                  Back-Office Administrateur — KPIs & Séances
                </Link>
              </li>
            </ul>
          </div>

          {/* Engagements & Règles */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
              Informations Pratiques
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <QrCode className="h-4 w-4 shrink-0 text-amber-400" />
                <span>E-Billet PDF signé avec contrôle anti-fraude à l’entrée</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Annulation en ligne autorisée jusqu’à 2h avant la séance</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Complexe Cinématographique SGSC — Salles Dolby Atmos & IMAX</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-zinc-900 pt-6 text-[11px] text-zinc-500 sm:flex-row">
          <p>© {new Date().getFullYear()} SGSC Cinéma. Tous droits réservés.</p>
          <p>Architecture SPA React + TypeScript + Vite & API REST ASP.NET Core</p>
        </div>
      </div>
    </footer>
  );
}
