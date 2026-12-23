import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { dateLabel, demoShowDate, formats, image, isFuture, type Movie, type Show } from '../../data/demoCinema';

interface Props {
  film: Movie;
  shows: Show[];
  compact?: boolean;
}

export function Schedule({ film, shows, compact = false }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => demoShowDate(i));
  const [day, setDay] = useState(days[2]);
  const [hidden, setHidden] = useState<string[]>([]);
  const rows = compact ? formats.filter(format => shows.some(item => item.format === format)) : formats;

  return <section className={`timetable ${compact ? 'compact' : ''}`} aria-label={`Séances de ${film.titre}`}>
    <div className="film-meta">
      <div>
        <Link to={`/films/${film.id}`}>{film.titre} {compact && film.classificationAge}</Link>
        <p>{film.genresText} <br />{film.dureeMinutes} min</p>
      </div>
      <strong>IMDb {film.rating.toFixed(1)}</strong>
    </div>
    <Link className="schedule-art" to={`/films/${film.id}`}>
      <img src={film.key === 'mortal' ? image('mortal-thumb') : film.afficheUrl} alt={film.titre} />
    </Link>
    {shows.length ? <>
      <div className="days">
        {days.map(date => <button key={date} aria-pressed={day === date} onClick={() => setDay(date)}>
          <span>{dateLabel(date, { weekday: 'long' })}</span>
          <span>{dateLabel(date, { weekday: 'short' })}</span>
          <b>{date.slice(-2)}</b>
          <small>{dateLabel(date, { month: 'short' })}</small>
        </button>)}
      </div>
      <div className="times">
        {rows.map(format => {
          const slots = shows.filter(show => show.format === format);
          const enabled = !!slots.length && !hidden.includes(format);
          return <div className="time-row" key={format}>
            <button className="format" aria-pressed={enabled} disabled={!slots.length} onClick={() =>
              setHidden(enabled ? [...hidden, format] : hidden.filter(item => item !== format))}>
              {format}{enabled && <Check size={16} />}
            </button>
            <div className="slots">
              {enabled && slots.map(show => isFuture(day, show.start)
                ? <Link key={show.id} to={`/reservation/${show.id}?date=${day}`}
                    title={`${show.room} · ${show.basePrice} MAD`}>{show.start} <small>{show.language}</small></Link>
                : <span key={show.id}>{show.start} · passée</span>)}
            </div>
          </div>;
        })}
      </div>
    </> : <p className="self-center text-zinc-400">Sortie le {dateLabel(film.dateSortie)} · Séances à venir</p>}
  </section>;
}
