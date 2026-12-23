import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, Search, SlidersHorizontal } from 'lucide-react';
import { demoShowtimes, formats, image, playing, upcoming, type Movie, dateLabel } from '../../data/demoCinema';
import { Schedule } from './Schedule';

const genres = [...new Set(playing.flatMap(movie => movie.genresText.split(', ')))].sort();

function MovieGrid({ films }: { films: Movie[] }) {
  return <div className="posters">
    {films.map(film => (
      <Link to={`/films/${film.id}`} key={film.id}>
        <div className="poster">
          <img loading="lazy" src={film.afficheUrl} alt="" />
          {film.statut === 'Prochainement' && <span><CalendarDays size={17} />{dateLabel(film.dateSortie)}</span>}
        </div>
        <h3>{film.titre}</h3>
        <small>{film.dureeMinutes} min <i /> {film.genresText}</small>
      </Link>
    ))}
  </div>;
}

export function Catalogue({ mode = 'home' }: { mode?: 'home' | 'films' | 'schedule' }) {
  const { search } = useLocation();
  const [query, setQuery] = useState(new URLSearchParams(search).get('q') ?? '');
  const [selected, setSelected] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [genre, setGenre] = useState('');
  const [language, setLanguage] = useState('');
  const schedule = mode === 'schedule';
  const matches = (film: Movie) =>
    `${film.titre} ${film.realisateur}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    film.genresText.includes(genre);
  const shows = demoShowtimes.filter(show =>
    (!language || language === show.language) && (!selected.length || selected.includes(show.format)));
  const results = [...playing.slice(1, 8), playing[0], ...playing.slice(8)]
    .filter(film => matches(film) && shows.some(show => show.filmId === film.id));
  const soon = language || selected.length ? [] : upcoming.filter(matches);

  return <div className={`catalogue ${mode !== 'home' ? 'listing' : ''}`} id="catalogue">
    {mode !== 'home' && <img className="listing-bg" src={image(schedule ? 'infinity' : 'wick')} alt="" />}
    <div className="wrap">
      <div className="section-title">
        <h2>{schedule ? 'Séances' : mode === 'home' ? 'À l’affiche cette semaine' : 'Films à l’affiche'}</h2>
        <label className="search-field"><input type="search" aria-label="Rechercher un film" placeholder="Rechercher"
          value={query} onChange={event => setQuery(event.target.value)} /><Search size={16} /></label>
      </div>
      <div className="formats">
        <button aria-pressed={!selected.length} onClick={() => setSelected([])}>Tous les films</button>
        {formats.map(format => <button key={format} aria-pressed={selected.includes(format)} onClick={() =>
          setSelected(selected.includes(format) ? selected.filter(item => item !== format) : [...selected, format])
        }>{format}</button>)}
        <button aria-expanded={more} aria-label="Autres filtres" onClick={() => setMore(!more)}><SlidersHorizontal size={17} /></button>
      </div>
      {more && <div className="mb-8 flex flex-wrap gap-4">
        <select aria-label="Genre" className="sg-input max-w-52" value={genre} onChange={e => setGenre(e.target.value)}>
          <option value="">Tous les genres</option>{genres.map(item => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Langue" className="sg-input max-w-52" value={language} onChange={e => setLanguage(e.target.value)}>
          <option value="">Toutes les langues</option><option>VF</option><option>VOSTFR</option>
        </select>
      </div>}
      {!results.length && <p className="py-8 text-zinc-400">Aucun film à l’affiche ne correspond à cette recherche.</p>}
      {schedule ? results.sort((a, b) => a.id - b.id).map(film =>
        <Schedule key={film.id} film={film} shows={shows.filter(show => show.filmId === film.id)} compact />
      ) : <MovieGrid films={results} />}
      {!schedule && soon.length > 0 && <>
        <h2 className="section-title upcoming"><span>Prochainement</span></h2>
        <MovieGrid films={soon} />
      </>}
    </div>
  </div>;
}
