import { demoShowDate, demoShowtimes, type Show } from './demoCinema';

export const rates = { Normal: 1, Étudiant: .8, Enfant: .65, VIP: 1 };
export type Fare = keyof typeof rates;
export type Seat = { code: string; fare: Fare };
export type Booking = {
  id: string;
  client: number;
  showId: number;
  date: string;
  seats: Seat[];
  total: number;
  cancelled?: boolean;
  scanned?: string[];
};

const storageKey = 'sgsc_demo_bookings_v1';

export function seatPrice(show: Show, seat: Seat) {
  return Math.round(show.basePrice * rates[seat.fare]) + (seat.fare === 'VIP' ? 25 : 0);
}

export function readBookings(): Booking[] {
  const saved = localStorage.getItem(storageKey);
  if (saved) return JSON.parse(saved);
  const samples: Booking[] = [
    { id: 'DEMO-0142', client: 101, showId: 108, date: demoShowDate(3), total: 200,
      seats: [{ code: 'F7', fare: 'Normal' }, { code: 'F8', fare: 'Normal' }] },
    { id: 'DEMO-0098', client: 101, showId: 201, date: demoShowDate(-7), total: 56,
      seats: [{ code: 'E11', fare: 'Étudiant' }] },
  ];
  saveBookings(samples);
  return samples;
}

export function saveBookings(bookings: Booking[]) {
  localStorage.setItem(storageKey, JSON.stringify(bookings));
}

export function soldSeats(showId: number, date: string) {
  return readBookings().filter(item => item.showId === showId && item.date === date && !item.cancelled)
    .flatMap(item => item.seats.map(seat => seat.code));
}

export function canCancel(booking: Booking) {
  const show = demoShowtimes.find(item => item.id === booking.showId);
  return show && !booking.cancelled && !booking.scanned?.length &&
    new Date(`${booking.date}T${show.start}`).getTime() - Date.now() >= 2 * 3600000;
}
