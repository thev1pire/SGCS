import { QRCodeSVG } from 'qrcode.react';
import { dateLabel, demoFilms, demoShowtimes } from '../../data/demoCinema';
import type { Booking } from '../../data/tickets';

export function Tickets({ booking }: { booking: Booking }) {
  const show = demoShowtimes.find(item => item.id === booking.showId)!;
  const film = demoFilms.find(item => item.id === show.filmId)!;
  return <div className="ticket-list">
    {booking.seats.map(({ code, fare }) => {
      const ref = `${booking.id}-${code}`;
      const used = booking.scanned?.includes(code);
      return <article className="admission" key={code}>
        <div className="stub">
          {booking.cancelled || used ? <strong>{used ? 'Utilisé' : 'Annulé'}</strong>
            : <QRCodeSVG title={ref} value={ref} size={86} marginSize={2} />}
          <small>{ref}</small>
        </div>
        <div className="ticket-image" style={{ backgroundImage: `linear-gradient(90deg,#070708c9,#07070855),url(${film.backdrop})` }}>
          <div className="flex justify-between">
            <span>{show.room} · {show.format} · {fare} · Billet test</span><img width="64" src="/afm-films.svg" alt="AFM Films" />
          </div>
          <h3>{film.titre}</h3>
          <dl>
            <div><dt>Rang</dt><dd>{code[0]}</dd></div>
            <div><dt>Place</dt><dd>{code.slice(1)}</dd></div>
            <div><dt>Date</dt><dd>{dateLabel(booking.date, { day: 'numeric', month: 'short' })}</dd></div>
            <div><dt>Heure</dt><dd>{show.start}</dd></div>
          </dl>
        </div>
      </article>;
    })}
  </div>;
}
