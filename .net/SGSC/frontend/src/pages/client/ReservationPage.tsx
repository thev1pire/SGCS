import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, Printer, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { SeatMap } from '../../components/booking/SeatMap';
import { Tickets } from '../../components/booking/Tickets';
import { useAuth } from '../../context/AuthContext';
import { dateLabel, demoFilms, demoShowDate, demoShowtimes, isFuture, type Show } from '../../data/demoCinema';
import { rates, readBookings, saveBookings, seatPrice, soldSeats, type Booking, type Fare, type Seat } from '../../data/tickets';

export function ReservationPage() {
  const { seanceId } = useParams();
  const { search } = useLocation();
  const show = demoShowtimes.find(item => item.id === Number(seanceId));
  const date = new URLSearchParams(search).get('date') ?? demoShowDate(2);
  if (!show || !Array.from({ length: 7 }, (_, i) => demoShowDate(i)).includes(date) || !isFuture(date, show.start)) {
    return <Link className="wrap block py-48" to="/seances">Séance indisponible. Choisir un autre horaire →</Link>;
  }
  return <Checkout key={show.id + date} show={show} date={date} />;
}

function Checkout({ show, date }: { show: Show; date: string }) {
  const film = demoFilms.find(item => item.id === show.filmId)!;
  const { user, loginDemo, isCaissier } = useAuth();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [sold, setSold] = useState(() => soldSeats(show.id, date));
  const [expires, setExpires] = useState(0);
  const [seconds, setSeconds] = useState(600);
  const [promo, setPromo] = useState('');
  const [confirmed, setConfirmed] = useState<Booking>();
  const steps = useRef<HTMLOListElement>(null);
  const step = confirmed ? 3 : expires ? 2 : 1;
  const discount = promo.trim().toUpperCase() === 'CINE20';
  const subtotal = seats.reduce((sum, seat) => sum + seatPrice(show, seat), 0);
  const total = Math.round(subtotal * (discount ? .8 : 1));

  useEffect(() => {
    if (!expires) return;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((expires - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {
        setExpires(0);
        setSeats([]);
        toast.error('Délai expiré. Veuillez choisir vos places à nouveau.');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expires]);

  function toggle(seat: Seat) {
    if (seats.some(item => item.code === seat.code)) setSeats(seats.filter(item => item.code !== seat.code));
    else if (seats.length === 8) toast.error('8 places maximum par réservation.');
    else setSeats([...seats, seat]);
  }

  function confirm() {
    if (Date.now() >= expires || !isFuture(date, show.start)) {
      toast.error('Ce créneau a expiré.');
      return;
    }
    const occupied = soldSeats(show.id, date);
    if (seats.some(seat => occupied.includes(seat.code))) {
      setSold(occupied);
      setSeats(seats.filter(seat => !occupied.includes(seat.code)));
      setExpires(0);
      toast.error('Certaines places ont été prises. Vérifiez la sélection.');
      return;
    }
    const client = user ?? loginDemo('Client');
    const booking = {
      id: `DEMO-${Date.now().toString(36).toUpperCase()}`, client: client.id,
      showId: show.id, date, seats, total,
    };
    saveBookings([booking, ...readBookings()]);
    setConfirmed(booking);
    setExpires(0);
  }

  return <>
    <div className="booking-head">
      <img className="backdrop" src={film.backdrop} alt="" />
      <div className="wrap"><h1>{film.titre}</h1></div>
    </div>
    <div className="wrap checkout">
      <aside>
        <Link to={`/films/${film.id}`}><img className="booking-poster" src={film.afficheUrl} alt={film.titre} /></Link>
        {confirmed ? <div className="ticket-actions">
          <form className="ticket-email" onSubmit={event => {
            event.preventDefault();
            const email = new FormData(event.currentTarget).get('email');
            const codes = seats.map(seat => `${confirmed.id}-${seat.code}`).join('\n');
            const body = `${film.titre} · ${date} à ${show.start} · ${show.room}\nBillets test\n${codes}`;
            window.location.href = `mailto:${encodeURIComponent(String(email))}?subject=AFM%20Films&body=${encodeURIComponent(body)}`;
          }}>
            <label>Partager mes billets par e-mail
              <input className="sg-input" name="email" type="email" placeholder="mon@email.com" required />
            </label>
            <button className="action">Préparer l’e-mail</button>
          </form>
          <p>Réservation test · {total} MAD</p>
          <button className="action" onClick={() => window.print()}><Printer size={16} /> Imprimer / PDF</button>
          <Link to="/mes-billets">Mes billets →</Link>
        </div> : <>
          <div className="selection">
            {!seats.length && <p>Choisissez jusqu’à 8 places sur le plan.</p>}
            {seats.map(seat => <div className="chosen" key={seat.code}>
              <strong>{seat.code}</strong>
              {step === 1 && seat.fare !== 'VIP' ?
                <select aria-label={`Tarif ${seat.code}`} value={seat.fare} onChange={event =>
                  setSeats(seats.map(item => item === seat ? { ...item, fare: event.target.value as Fare } : item))}>
                  {Object.keys(rates).filter(rate => rate !== 'VIP').map(rate => <option key={rate}>{rate}</option>)}
                </select> : <span>{seat.fare}</span>}
              <span>{seatPrice(show, seat)} MAD</span>
              {step === 1 && <button aria-label={`Retirer ${seat.code}`} onClick={() => toggle(seat)}><X size={17} /></button>}
            </div>)}
          </div>
          <div className="sum" aria-live="polite">Total : <strong>{total} MAD</strong></div>
          <div className="checkout-buttons">
            {step === 1 ? <>
              <Link className="sg-button-muted" to={`/films/${film.id}#seances`}>Annuler</Link>
              <button className="action" disabled={!seats.length} onClick={() => {
                setSeconds(600);
                setExpires(Date.now() + 600000);
                steps.current?.scrollIntoView({ block: 'nearest' });
              }}>Suivant</button>
            </> : <button className="sg-button-muted" onClick={() => setExpires(0)}>Modifier les places</button>}
          </div>
        </>}
      </aside>
      <section className="checkout-main">
        <ol ref={steps} className="steps">
          {['Choix des places', 'Paiement', 'Billets'].map((label, i) =>
            <li key={label} aria-current={step === i + 1 ? 'step' : undefined}>
              <span>{step > i + 1 ? <Check size={15} /> : i + 1}</span>{label}
            </li>)}
        </ol>
        {step === 1 && <div className="seat-stage">
          <SeatMap selection={seats} sold={sold} onToggle={toggle} />
          <dl className="session-info">
            <div><dt>Date</dt><dd><b>{date.slice(-2)}</b>{dateLabel(date, { month: 'short' })}</dd></div>
            <div><dt>Heure</dt><dd>{show.start}</dd></div>
            <div><dt>Format</dt><dd>{show.format}<small>{show.language}</small></dd></div>
            <div><dt>{show.room}</dt><dd>{show.basePrice} MAD</dd></div>
          </dl>
        </div>}
        {step === 2 && <div className="payment">
          <div className="flex items-center justify-between gap-4">
            <h2>Carte de test</h2>
            <time>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</time>
          </div>
          <p>{dateLabel(date)} à {show.start} · {show.room} · {show.format} · {show.language}</p>
          <div className="test-card">
            <b>AFM FILMS</b><strong>••••  ••••  ••••  4242</strong><span>CARTE TEST</span>
          </div>
          <label>Code promotionnel
            <input className="sg-input mt-2" placeholder="Ex. CINE20" value={promo} onChange={e => setPromo(e.target.value)} />
          </label>
          {promo && <p role="status">{discount ? 'Remise de 20 % appliquée' : 'Code non reconnu'}</p>}
          <p>Paiement test · aucun débit.</p>
          {isCaissier ? <Link className="action" to="/caissier/guichet">Ouvrir le guichet</Link> :
            <button className="action" onClick={confirm}>{user ? 'Confirmer' : 'Confirmer en mode test'} · {total} MAD</button>}
        </div>}
        {confirmed && <Tickets booking={confirmed} />}
      </section>
    </div>
  </>;
}
