export function ProgressBar({ value, color="#22c55e", animated=true, height=6, label }: { value: number; color?: string; animated?: boolean; height?: number; label?: string }) {
  return (
    <div>
      {label && (
        <div className="flex justify-between items-baseline mb-1">
          <span className="text-[10.5px] mono uppercase tracking-[0.14em]" style={{ color:"var(--muted)" }}>{label}</span>
          <span className="text-[11.5px] mono font-semibold tabular-nums">{value.toFixed(1)}%</span>
        </div>
      )}
      <div className="relative rounded-full overflow-hidden" style={{ background:"var(--track-bg)", height }}>
        <div className={animated ? "grow-w shimmer" : "shimmer"} style={{
          width:`${value}%`, height:"100%", position:"relative",
          background:`linear-gradient(90deg, ${color}, ${color}cc)`,
          boxShadow:`0 0 12px ${color}55`,
        }}/>
        <div className="absolute inset-0 flex pointer-events-none">
          {Array.from({length:9}).map((_,i)=>(
            <span key={i} style={{ width:"10%", borderRight: i<8 ? "1px solid rgba(0,0,0,.4)" : "none" }}/>
          ))}
        </div>
      </div>
    </div>
  );
}
