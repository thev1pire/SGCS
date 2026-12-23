import { useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { Movie } from '../../data/demoCinema';

export function Trailer({ film }: { film: Movie }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  return <>
    <button className="play" onClick={() => { setPlaying(true); dialog.current?.showModal(); }}>
      <span><Play fill="currentColor" strokeWidth={0} /></span>Bande-annonce
    </button>
    <dialog className="trailer" ref={dialog} onClose={() => setPlaying(false)}>
      <div className="flex items-center justify-between gap-3 p-4">
        <a target="_blank" rel="noreferrer" href={`https://youtu.be/${film.trailer}`}>{film.titre} · Voir sur YouTube ↗</a>
        <button aria-label="Fermer" onClick={() => dialog.current?.close()}><X /></button>
      </div>
      {playing && <iframe className="aspect-video w-full" title={`Bande-annonce : ${film.titre}`}
        src={`https://www.youtube-nocookie.com/embed/${film.trailer}?autoplay=1`} allow="autoplay; fullscreen" />}
    </dialog>
  </>;
}
