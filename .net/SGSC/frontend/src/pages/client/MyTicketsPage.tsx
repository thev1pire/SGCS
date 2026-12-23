import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tickets } from '../../components/booking/Tickets';
import { useAuth } from '../../context/AuthContext';
import { dateLabel, demoShowtimes, isFuture } from '../../data/demoCinema';
import { canCancel, readBookings, saveBookings, type Booking } from '../../data/tickets';

export function MyTicketsPage() {
  const { user } = useAuth();
  const [history, setHistory] = useState(false);
  const [bookings, setBookings] = useState(readBookings);
  const visible = bookings.filter(item => {
    const show = demoShowtimes.find(show => show.id === item.showId);
    return item.client === user?.id && show && (item.cancelled || !isFuture(item.date, show.start)) === history;
  });

  function cancel(item: Booking) {
    if (!window.confirm('Annuler cette réservation ?')) return;
    const latest = readBookings();
    const current = latest.find(entry => entry.id === item.id);
    if (current && canCancel(current)) {
      current.cancelled = true;
      saveBookings(latest);
      setHistory(true);
    }
    setBookings(latest);
  }

  return <div className="wrap wallet">
    <h1 className="section-title"><span>Mes billets</span></h1>
    <div className="formats">
      <button aria-pressed={!history} onClick={() => setHistory(false)}>À venir</button>
      <button aria-pressed={history} onClick={() => setHistory(true)}>Historique</button>
    </div>
    {!visible.length && <Link to="/seances">Aucun billet. Voir les séances →</Link>}
    {visible.map(item => <section key={item.id}>
      <div className="ticket-actions">
        <h2>{dateLabel(item.date)} · {item.total} MAD</h2>
        <p>{item.id} {item.cancelled && '· Annulée'}</p>
        {!history && <>
          <button className="action" onClick={event => {
            const current = event.currentTarget.closest('section');
            current?.classList.add('print-current');
            window.print();
            current?.classList.remove('print-current');
          }}>Imprimer / PDF</button>
          <button disabled={!canCancel(item)} onClick={() => cancel(item)}>Annuler la réservation</button>
          <small>Jusqu’à 2 h avant la séance, avant validation du billet.</small>
        </>}
      </div>
      <Tickets booking={item} />
    </section>)}
  </div>;
}
