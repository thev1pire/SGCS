import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ShareLinks } from '../../components/common/Footer';
import { Trailer } from '../../components/movies/Trailer';
import { Catalogue } from '../../components/movies/Catalogue';
import { dateLabel, demoShowDate, demoShowtimes, image, playing } from '../../data/demoCinema';

const featured = [playing[0], playing[1], playing[2], playing[4], playing[5]];

export function HomePage() {
  const [index, setIndex] = useState(1);
  const film = featured[index];
  const featuredShow = demoShowtimes.find(show => show.filmId === film.id && show.format.startsWith('IMAX'))
    ?? demoShowtimes.find(show => show.filmId === film.id);
  const venom = film.key === 'venom';
  const move = (step: number) => setIndex((index + step + featured.length) % featured.length);

  return <>
    <section className={`feature ${venom ? 'venom' : ''}`} aria-label="Films à la une">
      <picture key={film.id}>
        {venom && <source media="(max-width: 760px)" srcSet={film.backdrop} />}
        <img className="backdrop" fetchPriority="high" src={venom ? image('venom-feature') : film.backdrop} alt="" />
      </picture>
      <div className="wrap feature-body">
        <h1 className="feature-title" aria-live="polite">
          <Link to={`/films/${film.id}`}>
            {venom ? <><span className="sr-only">Venom</span><img src={image('venom-title')} alt="" /></> : film.titre}
          </Link>
        </h1>
        <div className="feature-book">
          <Link className="action" to={`/films/${film.id}#seances`}>Réserver</Link>
          <span>{dateLabel(demoShowDate(2), { day: 'numeric', month: 'long', year: 'numeric' })}<br />
            {featuredShow?.format}</span>
        </div>
        <Trailer film={film} />
        <ShareLinks />
        <div className="slides">
          <button aria-label="Film précédent" onClick={() => move(-1)}><ArrowLeft /></button>
          {featured.map((item, i) => <button key={item.id} aria-label={item.titre} aria-pressed={i === index}
            onClick={() => setIndex(i)}>0{i + 1}</button>)}
          <button aria-label="Film suivant" onClick={() => move(1)}><ArrowRight /></button>
        </div>
      </div>
    </section>
    <Catalogue />
    <section id="actualites" className="wrap news">
      <h2 className="section-title"><span>Actualités</span></h2>
      <div>
        <Link to="/films/1"><img loading="lazy" src={image('london')} alt="" />Mortal Engines : dans les coulisses de Londres</Link>
        <Link to="/seances"><img loading="lazy" src={image('aquaman')} alt="" />Les séances IMAX 3D de la semaine</Link>
        <Link to="/films/2"><img loading="lazy" src={image('venom-4')} alt="" />Découvrez la bande-annonce de Venom</Link>
      </div>
    </section>
  </>;
}
