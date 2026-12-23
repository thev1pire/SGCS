import { useState } from 'react';
import toast from 'react-hot-toast';
import { SeatMap } from '../../components/booking/SeatMap';
import { Tickets } from '../../components/booking/Tickets';
import { dateLabel, demoFilms, demoShowDate, demoShowtimes, isFuture, type Show } from '../../data/demoCinema';
import { readBookings, saveBookings, seatPrice, soldSeats, type Booking, type Fare, type Seat } from '../../data/tickets';

function label(show: Show) {
  const film = demoFilms.find(item => item.id === show.filmId)!;
  return `${film.titre} · ${show.start} · ${show.room} · ${show.format} ${show.language}`;
}

function Counter({ show, day }: { show: Show; day: string }) {
  const [sold, setSold] = useState(() => soldSeats(show.id, day));
  const [selection, setSelection] = useState<Seat[]>([]);
  const [fare, setFare] = useState<Fare>('Normal');
  const [payment, setPayment] = useState('Espèces');
  const [receipt, setReceipt] = useState<Booking>();
  const [code, setCode] = useState('');
  const seats = selection.map(item => item.fare === 'VIP' ? item : { ...item, fare });
  const total = seats.reduce((sum, seat) => sum + seatPrice(show, seat), 0);

  function sell() {
    if (!isFuture(day, show.start)) return toast.error('La séance a déjà commencé.');
    const occupied = soldSeats(show.id, day);
    if (seats.some(seat => occupied.includes(seat.code))) {
      setSelection([]);
      setSold(occupied);
      return toast.error('Ces places ne sont plus disponibles.');
    }
    const booking = {
      id: `POS-${Date.now().toString(36).toUpperCase()}`, client: 0,
      showId: show.id, date: day, seats, total, payment,
    };
    saveBookings([booking, ...readBookings()]);
    setReceipt(booking);
    setSelection([]);
    setSold(soldSeats(show.id, day));
  }

  function validate() {
    const ref = code.trim().toUpperCase();
    const bookings = readBookings();
    const booking = bookings.find(item => item.seats.some(seat => `${item.id}-${seat.code}` === ref));
    if (!booking || booking.cancelled) return toast.error('Billet inconnu ou annulé.');
    if (booking.showId !== show.id || booking.date !== day) return toast.error('Mauvaise séance.');
    const seat = ref.slice(ref.lastIndexOf('-') + 1);
    if (booking.scanned?.includes(seat)) return toast.error('Billet déjà utilisé.');
    booking.scanned = [...booking.scanned ?? [], seat];
    saveBookings(bookings);
    if (booking.id === receipt?.id) setReceipt(booking);
    toast.success(`Entrée test validée · ${show.room} · ${seat}`);
    setCode('');
  }

  return <div className="counter grid gap-8 lg:grid-cols-[1.5fr_1fr]">
    <div className="sg-panel min-w-0">
      <SeatMap sold={sold} selection={selection} onToggle={seat => {
        setSelection(selection.some(item => item.code === seat.code)
          ? selection.filter(item => item.code !== seat.code) : [...selection, seat]);
      }} />
    </div>
    <div className="grid content-start gap-6">
      <div className="sg-panel grid gap-4">
        <h2 className="text-xl font-bold">Vente au guichet</h2>
        <p>{seats.map(item => item.code).join(' · ') || 'Choisissez vos places.'}</p>
        <label>Tarif hors VIP
          <select className="sg-input mt-2" value={fare} onChange={e => setFare(e.target.value as Fare)}>
            <option>Normal</option><option>Étudiant</option><option>Enfant</option>
          </select>
        </label>
        <label>Encaissement
          <select className="sg-input mt-2" value={payment} onChange={e => setPayment(e.target.value)}>
            <option>Espèces</option><option>Carte TPE</option>
          </select>
        </label>
        <button onClick={sell} disabled={!seats.length} className="action">Vente test · {total} MAD</button>
      </div>
      <form className="sg-panel grid gap-4" onSubmit={e => { e.preventDefault(); validate(); }}>
        <label>Contrôle d’entrée
          <input required className="sg-input mt-2" value={code} onChange={e => setCode(e.target.value)}
            placeholder="Scanner ou saisir le code du billet" />
        </label>
        <button className="sg-button-muted">Vérifier et valider</button>
      </form>
    </div>
    {receipt && <div className="max-w-2xl">
      <Tickets booking={receipt} />
      <button className="action mt-5" onClick={() => window.print()}>Imprimer</button>
    </div>}
  </div>;
}

export function PosBookingPage() {
  const days = Array.from({ length: 7 }, (_, i) => demoShowDate(i));
  const [day, setDay] = useState(days[0]);
  const [showId, setShowId] = useState(101);
  const shows = demoShowtimes.filter(item => isFuture(day, item.start));
  const show = shows.find(item => item.id === showId) ?? shows[0];
  return <div className="pos">
    <div className="mb-6 grid gap-4 sm:grid-cols-[1fr_2fr]">
      <select className="sg-input" aria-label="Date" value={day} onChange={e => setDay(e.target.value)}>
        {days.map(date => <option key={date} value={date}>{dateLabel(date)}</option>)}
      </select>
      <select className="sg-input" aria-label="Séance" value={show?.id ?? ''} onChange={e => setShowId(Number(e.target.value))}>
        {shows.map(item => <option key={item.id} value={item.id}>{label(item)}</option>)}
      </select>
    </div>
    {show ? <Counter key={show.id + day} show={show} day={day} /> : <p>Plus de séance aujourd’hui. Choisissez une autre date.</p>}
  </div>;
}
