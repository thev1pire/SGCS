export function SeatLegend() {
  const items = [
    { label: 'Standard Libre', color: 'bg-zinc-800 border-zinc-600' },
    { label: 'VIP (+25 MAD)', color: 'bg-amber-500/20 border-amber-500/60' },
    { label: 'PMR', color: 'bg-sky-500/20 border-sky-500/60' },
    { label: 'Sélectionné', color: 'bg-emerald-500 border-emerald-400' },
    { label: 'Verrouillé (10 min)', color: 'bg-orange-500/30 border-orange-500/60' },
    { label: 'Occupé', color: 'bg-zinc-900 border-zinc-800 opacity-50' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/70 px-4 py-2.5 text-xs text-zinc-300">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span className={`h-3.5 w-3.5 rounded border ${item.color}`} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
