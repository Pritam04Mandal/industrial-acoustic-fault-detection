"use client";

interface AnomalyDay { day: string; fan: number; pump: number; slider: number; valve: number; }
interface LineSeries { key: string; color: string; label: string; }

export function BarChartAnomaly({ data }: { data: AnomalyDay[] }) {
  const width = 560, height = 240;
  const padL = 36, padR = 12, padT = 14, padB = 28;
  const plotW = width - padL - padR, plotH = height - padT - padB;
  const series = ["fan","pump","slider","valve"] as const;
  const seriesColor = { fan:"#3b82f6", pump:"#60a5fa", slider:"#22d3ee", valve:"#a78bfa" };
  const rawMax = Math.max(...data.flatMap(d => series.map(s => d[s])), 1);
  const max = Math.ceil(rawMax * 1.25) || 10;
  const groupW = plotW / data.length;
  const barW = (groupW - 16) / series.length;
  const tickCount = 5;
  const tickStep = Math.ceil(max / tickCount);
  const yTicks = Array.from({length: tickCount + 1}, (_, i) => i * tickStep).filter(t => t <= max);
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} role="img">
      {yTicks.map(t => {
        const y = padT + plotH - (t/max)*plotH;
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={width-padR} y2={y} style={{stroke:"var(--grid)"}} strokeDasharray={t===0?"":"2 4"}/>
            <text x={padL-8} y={y+3} textAnchor="end" fontSize="10" style={{fill:"var(--dim)"}} fontFamily="JetBrains Mono">{t}</text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const gx = padL + i*groupW + 8;
        return (
          <g key={i}>
            {series.map((s, j) => {
              const v = d[s];
              const h = (v/max)*plotH;
              const x = gx + j*barW;
              const y = padT + plotH - h;
              return (
                <g key={s}>
                  <rect x={x} y={y} width={barW-2} height={h} fill={seriesColor[s]} opacity={0.92} rx={1}/>
                  <rect x={x} y={y} width={barW-2} height={2} fill="#fff" opacity={0.18} rx={1}/>
                </g>
              );
            })}
            <text x={gx+(groupW-16)/2} y={height-10} textAnchor="middle" fontSize="10.5" style={{fill:"var(--muted)"}} fontFamily="Inter">{d.day}</text>
          </g>
        );
      })}
      <line x1={padL} y1={padT+plotH} x2={width-padR} y2={padT+plotH} style={{stroke:"var(--border)"}}/>
    </svg>
  );
}

export function DonutHealth({ normal = 3, faulty = 1, size = 220 }: { normal?: number; faulty?: number; size?: number }) {
  const total = normal + faulty;
  const cx = size/2, cy = size/2;
  const r = size*0.36, rIn = size*0.26;
  let cum = 0;
  const segs = [
    { v: normal, c: "#22c55e" },
    { v: faulty,  c: "#ef4444" },
  ];
  const arcPath = (start: number, end: number) => {
    const a0 = (start/total)*Math.PI*2 - Math.PI/2;
    const a1 = (end/total)*Math.PI*2 - Math.PI/2;
    const large = end-start > total/2 ? 1 : 0;
    const x0=cx+r*Math.cos(a0), y0=cy+r*Math.sin(a0);
    const x1=cx+r*Math.cos(a1), y1=cy+r*Math.sin(a1);
    const xi1=cx+rIn*Math.cos(a1), yi1=cy+rIn*Math.sin(a1);
    const xi0=cx+rIn*Math.cos(a0), yi0=cy+rIn*Math.sin(a0);
    return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${rIn} ${rIn} 0 ${large} 0 ${xi0} ${yi0} Z`;
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {segs.map((s, i) => {
        const start = cum; cum += s.v; const end = cum;
        return <path key={i} d={arcPath(start, end)} fill={s.c} opacity={i===1?0.95:0.9}/>;
      })}
      <circle cx={cx} cy={cy} r={rIn-2} style={{fill:"var(--panel)"}}/>
      <text x={cx} y={cy-4} textAnchor="middle" fontSize="28" fontWeight="700" style={{fill:"var(--text)"}} fontFamily="JetBrains Mono">
        {Math.round((normal/total)*100)}%
      </text>
      <text x={cx} y={cy+14} textAnchor="middle" fontSize="10.5" style={{fill:"var(--muted)"}} letterSpacing="0.08em">HEALTHY</text>
    </svg>
  );
}

export function LineChartPredictions({ data, series }: { data: Record<string,unknown>[]; series: LineSeries[] }) {
  const width = 920, height = 280;
  const padL = 40, padR = 14, padT = 16, padB = 28;
  const plotW = width - padL - padR, plotH = height - padT - padB;
  const max = Math.max(...data.flatMap(d => series.map(s => d[s.key] as number))) * 1.15;
  const sx = (i: number) => padL + (i/(data.length-1))*plotW;
  const sy = (v: number) => padT + plotH - (v/max)*plotH;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`}>
      {Array.from({length:6}).map((_,i) => {
        const v = (max/5)*i;
        const y = sy(v);
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={width-padR} y2={y} style={{stroke:"var(--grid)"}} strokeDasharray={i===0?"":"2 4"}/>
            <text x={padL-8} y={y+3} textAnchor="end" fontSize="10" style={{fill:"var(--dim)"}} fontFamily="JetBrains Mono">{Math.round(v)}</text>
          </g>
        );
      })}
      {data.map((d,i) => (
        i % Math.ceil(data.length/8) === 0 || i === data.length-1 ? (
          <text key={i} x={sx(i)} y={height-10} textAnchor="middle" fontSize="10.5" style={{fill:"var(--muted)"}}>{d.t as string}</text>
        ) : null
      ))}
      {series.map(s => {
        const pathD = data.map((row,i) => `${i===0?'M':'L'} ${sx(i)} ${sy(row[s.key] as number)}`).join(' ');
        return (
          <g key={s.key}>
            <path d={pathD} fill="none" stroke={s.color} strokeWidth="1.8" opacity="0.95"/>
            {data.map((row,i) => (
              <circle key={i} cx={sx(i)} cy={sy(row[s.key] as number)} r="2" style={{fill:"var(--panel)"}} stroke={s.color} strokeWidth="1.4"/>
            ))}
          </g>
        );
      })}
      <line x1={padL} y1={padT+plotH} x2={width-padR} y2={padT+plotH} style={{stroke:"var(--border)"}}/>
    </svg>
  );
}

export function ConfidenceRing({ value = 0, color = "#22c55e", size = 180, label = "CONFIDENCE" }: { value?: number; color?: string; size?: number; label?: string }) {
  const cx = size/2, cy = size/2, r = size*0.42;
  const C = 2*Math.PI*r;
  const off = C*(1-value/100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" style={{stroke:"var(--track-bg)"}} strokeWidth="10"/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="10"
        strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{transition:"stroke-dashoffset 1.2s cubic-bezier(.2,.7,.2,1)"}}/>
      <text x={cx} y={cy-2} textAnchor="middle" fontSize="32" fontWeight="700" style={{fill:"var(--text)"}} fontFamily="JetBrains Mono">{value.toFixed(1)}%</text>
      <text x={cx} y={cy+18} textAnchor="middle" fontSize="10" style={{fill:"var(--muted)"}} letterSpacing="0.14em">{label}</text>
    </svg>
  );
}

export function Waveform({ width=600, height=60, seed=1, color="#3b82f6" }: { width?: number; height?: number; seed?: number; color?: string }) {
  const N = 140;
  let h = seed;
  const rand = () => { h = (h*9301+49297)%233280; return h/233280; };
  const bars = Array.from({length:N}, () => 0.15 + rand()*0.85);
  const bw = width/N;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`}>
      {bars.map((v,i) => {
        const bh = v*height*0.9;
        return <rect key={i} x={i*bw+0.4} y={(height-bh)/2} width={bw-0.8} height={bh} rx="0.5" fill={color} opacity={0.25+v*0.55}/>;
      })}
    </svg>
  );
}

export function Sparkline({ data, color="#3b82f6", width=60, height=22 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data), min = Math.min(...data);
  const sx = (i: number) => (i/(data.length-1))*width;
  const sy = (v: number) => height - ((v-min)/(max-min||1))*height*0.9 - 2;
  const d = data.map((v,i) => `${i===0?'M':'L'} ${sx(i)} ${sy(v)}`).join(' ');
  return (
    <svg width={width} height={height}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.4"/>
      <circle cx={sx(data.length-1)} cy={sy(data[data.length-1])} r="2" fill={color}/>
    </svg>
  );
}
