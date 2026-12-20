import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle: string;
  trend?: string;
  icon: ReactNode;
}

export function StatsCard({ title, value, subtitle, trend, icon }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold text-zinc-100">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400">
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <span className="text-zinc-400">{subtitle}</span>
        {trend && (
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-400">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
