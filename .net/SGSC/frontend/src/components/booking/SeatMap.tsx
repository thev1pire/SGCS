import { Accessibility, LockKeyhole } from 'lucide-react';
import type { Seat } from '../../data/tickets';

const rows = [11, 13, 15, 15, 15, 15, 15, 17, 17, 17, 17, 17, 17, 17];
const held = ['B6', 'B7', 'D4', 'I14', 'I15'];
const aisles = [3, 7, 11, 15];

interface Props {
  selection: Seat[];
  sold: string[];
  onToggle: (seat: Seat) => void;
}

export function SeatMap({ selection, sold, onToggle }: Props) {
  return <div className="auditorium">
    <div className="screen" aria-label="Écran" />
    <div className="seats">
      {rows.map((count, row) => (
        <div key={row} className="seat-row">
          {Array.from({ length: count }, (_, i) => {
            const code = String.fromCharCode(65 + row) + (i + 1);
            const accessible = row === 13 && (i === 0 || i === 16);
            const vip = row === 13 && !accessible;
            const reserved = sold.includes(code) || (!accessible && (i * 7 + row * 3 + 4) % 13 < 3);
            const locked = held.includes(code);
            const selected = selection.some(seat => seat.code === code);
            const type = accessible ? 'PMR' : vip ? 'VIP' : 'Standard';
            const label = `${code} · ${type} · ${reserved ? 'Occupé' : locked ? 'Verrouillé' : selected ? 'Sélectionné' : 'Libre'}`;
            if (row === 13 && aisles.includes(i + 1)) return <i key={i} />;
            return <button key={code} disabled={reserved || locked} aria-label={label} title={label}
              aria-pressed={selected} className={`seat ${type}`}
              onClick={() => onToggle({ code, fare: vip ? 'VIP' : 'Normal' })}>
              {locked ? <LockKeyhole /> : accessible ? <Accessibility /> : null}
            </button>;
          })}
        </div>
      ))}
    </div>
    <div className="seat-key">
      <span>Libre</span><span>Occupé</span><span>Sélection</span><span>VIP</span>
      <span><Accessibility size={14} /> PMR</span><span><LockKeyhole size={12} /> Bloqué</span>
    </div>
  </div>;
}
