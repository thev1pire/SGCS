import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Schedule } from '../../components/movies/Schedule';
import { Trailer } from '../../components/movies/Trailer';
import { dateLabel, demoFilms, demoShowtimes, image, type Movie } from '../../data/demoCinema';

function Gallery({ film }: { film: Movie }) {
  const mortal = film.key === 'mortal';
  const frames = mortal ? ['mortal-6', 'mortal-3', 'mortal-8', 'london', 'mortal-13']
    : film.key === 'venom' ? ['venom-3', 'venom-4', 'venom-5', 'venom-8', 'venom']
    : [film.key, ...(film.id <= 10 ? [`${film.key}-still`] : []), `${film.key}-poster`];
  const [index, setIndex] = useState(mortal ? 3 : 0);
  function move(step: number) { setIndex((index + step + frames.length) % frames.length); }

  return <section className="credits gallery">
    <h2>Distribution</h2><h2>Galerie photo</h2>
    <ul>
      {film.acteurs.split(', ').map((name, i) => <li key={name}>
        {mortal && <img loading="lazy" src={image(`cast-${i}`)} alt="" />}{name}
      </li>)}
    </ul>
    <div>
      <img loading="lazy" className="gallery-main" src={image(frames[index])} alt={`${film.titre}, image ${index + 1}`} />
      <div className="gallery-controls">
        <button aria-label="Image précédente" onClick={() => move(-1)}><ArrowLeft /></button>
        {frames.map((frame, i) => <button key={frame} aria-pressed={i === index} onClick={() => setIndex(i)}>
          <img loading="lazy" src={image(frame)} alt={`Image ${i + 1}`} />
        </button>)}
        <button aria-label="Image suivante" onClick={() => move(1)}><ArrowRight /></button>
      </div>
    </div>
  </section>;
}

export function FilmDetailPage() {
  const { filmId } = useParams();
  const film = demoFilms.find(item => item.id === Number(filmId));
  if (!film) return <Link className="wrap block py-40" to="/films">Film introuvable. Retour au catalogue →</Link>;
  const shows = demoShowtimes.filter(show => show.filmId === film.id);
  const facts = [
    ['Public', film.classificationAge],
    ['Langue', 'Anglais'],
    ['Sortie', dateLabel(film.dateSortie, { day: 'numeric', month: 'short', year: 'numeric' })],
    ['Réalisation', film.realisateur],
  ];
  return <>
    <section className="detail-hero">
      <img className="backdrop" src={film.backdrop} alt="" />
      <div className="wrap"><h1>{film.titre}</h1><Trailer film={film} /></div>
    </section>
    <div className="wrap film-page">
      <div id="seances"><Schedule key={film.id} film={film} shows={shows} /></div>
      <section className="credits">
        <h2>Détails</h2><h2>Synopsis</h2>
        <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div>{film.synopsis.split('\n').map(text => <p key={text}>{text}</p>)}</div>
      </section>
      <Gallery key={film.id} film={film} />
    </div>
  </>;
}
