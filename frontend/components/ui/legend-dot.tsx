export function LegendDot({ color, label, value }: { color: string; label: string; value?: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-2 h-2 rounded-sm" style={{ background:color, boxShadow:`0 0 6px ${color}88` }}/>
      <span className="text-[11.5px]" style={{ color:"var(--muted)" }}>{label}</span>
      {value !== undefined && <span className="text-[11.5px] mono font-semibold tabular-nums ml-1">{value}</span>}
    </div>
  );
}
