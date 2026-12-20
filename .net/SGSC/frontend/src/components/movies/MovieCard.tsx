import { Clock, Play, Star, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Film } from '../../types/cinema';

interface MovieCardProps {
  film: Film;
  horaires?: string[];
  formatBadge?: string;
}

export function MovieCard({ film, horaires = [], formatBadge = 'IMAX / VF' }: MovieCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 transition hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/5">
      {/* Affiche stylisée */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-zinc-800 via-zinc-900 to-zinc-950 p-4">
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">
              {formatBadge}
            </span>
            <span className="rounded-md border border-zinc-700 bg-zinc-950/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
              {film.classificationAge}
            </span>
          </div>

          <div>
            {film.genres && film.genres.length > 0 && (
              <div className="mb-1.5 flex flex-wrap gap-1.5">
                {film.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="text-[11px] font-medium text-amber-400/90"
                  >
                    #{genre.nom}
                  </span>
                ))}
              </div>
            )}
            <h3 className="text-lg font-bold leading-snug text-zinc-100 group-hover:text-amber-300 transition-colors">
              {film.titre}
            </h3>
            <p className="text-xs text-zinc-400">Réal. {film.realisateur}</p>
          </div>
        </div>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              {film.dureeMinutes} min
            </span>
            {film.noteMoyenne && (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                {film.noteMoyenne.toFixed(1)} / 5
              </span>
            )}
          </div>

          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
            {film.synopsis}
          </p>
        </div>

        <div className="mt-4 border-t border-zinc-800/80 pt-3">
          {horaires.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {horaires.map((heure) => (
                <Link
                  key={heure}
                  to="/mes-billets"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-200 transition hover:border-amber-500 hover:bg-amber-500/15 hover:text-amber-300"
                >
                  <Ticket className="h-3 w-3 text-amber-400" />
                  {heure}
                </Link>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
              <Play className="h-3.5 w-3.5" />
              Sortie prévue le {film.dateSortie}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
