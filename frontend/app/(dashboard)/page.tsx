"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SectionTitle } from "@/components/ui/section-title";
import { KpiCard } from "@/components/ui/kpi-card";
import { MachineCard, type Machine } from "@/components/ui/machine-card";
import { LegendDot } from "@/components/ui/legend-dot";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Dropdown } from "@/components/ui/dropdown";
import { Icon } from "@/components/icons";
import { BarChartAnomaly, DonutHealth, Sparkline } from "@/components/charts";
import {
  getStats, getMachineStatus, getDailyStats, getHistory,
  type MachineStatusRecord, type DailyStatRecord, type HistoryRecord,
} from "@/lib/api";

// ── static machine metadata ───────────────────────────────────────────────────

const MACHINE_META: Record<string, { id: string; name: string; icon: string; seed: number }> = {
  fan:    { id: "FAN-A03", name: "Cooling Fan",     icon: "fan",    seed: 4  },
  pump:   { id: "PMP-B12", name: "Hydraulic Pump",  icon: "pump",   seed: 11 },
  slider: { id: "SLD-C07", name: "Conveyor Slider", icon: "slider", seed: 23 },
  valve:  { id: "VLV-D04", name: "Pressure Valve",  icon: "valve",  seed: 41 },
};

// ── helpers ───────────────────────────────────────────────────────────────────

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function machineIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes("slider")) return "slider";
  if (l.includes("pump"))   return "pump";
  if (l.includes("fan"))    return "fan";
  return "valve";
}

interface AnomalyDay { day: string; fan: number; pump: number; slider: number; valve: number; }

function buildChartData(rows: DailyStatRecord[], days: number): AnomalyDay[] {
  const map = new Map<string, AnomalyDay>();
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    map.set(key, { day: new Date(key + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" }), fan: 0, pump: 0, slider: 0, valve: 0 });
  }
  for (const r of rows) {
    const entry = map.get(r.day);
    if (entry) (entry as unknown as Record<string, number>)[r.machine_type] = r.abnormal;
  }
  return Array.from(map.values());
}

function buildMachines(records: MachineStatusRecord[]): Machine[] {
  return ["fan", "pump", "slider", "valve"].map(mt => {
    const rec    = records.find(r => r.machine_type === mt);
    const meta   = MACHINE_META[mt];
    const latest = rec?.latest ?? null;
    return {
      id:          meta.id,
      name:        meta.name,
      icon:        meta.icon,
      seed:        meta.seed,
      status:      latest ? (latest.label === "ABNORMAL" ? "FAULTY" : "NORMAL") : "NORMAL",
      confidence:  latest?.confidence ?? 0,
      lastChecked: latest ? timeAgo(latest.timestamp) : "No data",
      samples:     rec?.total_uploads ?? 0,
    } satisfies Machine;
  });
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [alertFilter, setAlertFilter] = useState("All machines");

  const alertMachine = alertFilter === "All machines" ? undefined : alertFilter.toLowerCase();

  const { data: stats }    = useQuery({ queryKey: ["stats"],           queryFn: getStats });
  const { data: machRaw }  = useQuery({ queryKey: ["machines"],        queryFn: getMachineStatus });
  const { data: dailyRaw } = useQuery({ queryKey: ["stats/daily", 7], queryFn: () => getDailyStats(7) });
  const { data: alerts }   = useQuery({
    queryKey: ["history", "alerts", alertMachine],
    queryFn:  () => getHistory({ limit: 6, machine_type: alertMachine }),
  });

  const machines    = machRaw  ? buildMachines(machRaw)       : [];
  const anomalyData = dailyRaw ? buildChartData(dailyRaw, 7)  : [];

  const activeMachines  = machines.filter(m => m.samples > 0);
  const faultyMachines  = activeMachines.filter(m => m.status === "FAULTY");
  const healthyMachines = activeMachines.filter(m => m.status === "NORMAL");
  const pendingMachines = machines.filter(m => m.samples === 0);

  const kpis = [
    {
      icon: "machines", label: "Total Machines", accent: "#3b82f6",
      value: "4",
      delta: "Monitored", deltaTone: "muted" as const,
      footer: "4 machine types",
      sparkline: <Sparkline data={[4,4,4,4,4,4,4]} color="#3b82f6" width={44}/>,
    },
    {
      icon: "healthy", label: "Healthy", accent: "#22c55e",
      value: machRaw ? String(healthyMachines.length) : "—",
      delta: activeMachines.length ? `${Math.round((healthyMachines.length / activeMachines.length) * 100)}%` : "—",
      deltaTone: "ok" as const,
      footer: healthyMachines.length
        ? healthyMachines.map(m => m.id).join(" · ")
        : activeMachines.length ? "0 healthy" : "No data yet",
      sparkline: <Sparkline data={[4,3,4,4,3,3, healthyMachines.length || 0]} color="#22c55e" width={44}/>,
    },
    {
      icon: "faulty", label: "Faulty", accent: "#ef4444",
      value: machRaw ? String(faultyMachines.length) : "—",
      delta: faultyMachines.length ? `+${faultyMachines.length} now` : "0 now",
      deltaTone: faultyMachines.length ? "bad" as const : "ok" as const,
      footer: faultyMachines.length
        ? faultyMachines.map(m => m.id).join(", ")
        : activeMachines.length ? "All healthy" : "No data yet",
      sparkline: <Sparkline data={[0,0,0,0,1,1, faultyMachines.length]} color="#ef4444" width={44}/>,
    },
    {
      icon: "analyse", label: "Faults Today", accent: "#f59e0b",
      value: stats ? String(stats.faults_today ?? 0) : "—",
      delta: stats ? `${stats.analysed_today ?? 0} analysed` : "—",
      deltaTone: (stats?.faults_today ?? 0) > 0 ? "bad" as const : "ok" as const,
      footer: stats ? `${stats.abnormal} abnormal overall` : "Loading…",
      sparkline: <Sparkline data={[0,0,0,0,0,0, stats?.faults_today ?? 0]} color="#f59e0b" width={44}/>,
    },
  ];

  const placeholderMachines = ["fan","pump","slider","valve"].map(mt => {
    const meta = MACHINE_META[mt];
    return { id: meta.id, name: meta.name, icon: meta.icon, seed: meta.seed,
             status: "NORMAL" as const, confidence: 0, lastChecked: "No data", samples: 0 };
  });

  return (
    <>
      <TopBar title="Plant Overview" subtitle="4 machines · upload-based"/>
      <div className="px-8 pt-6 pb-12">

        {/* Page header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Plant Overview</h1>
            <p className="text-[12.5px] mt-0.5" style={{ color:"var(--muted)" }}>
              Latest acoustic anomaly classifications from uploaded samples.
            </p>
          </div>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {kpis.map((k,i) => <KpiCard key={i} {...k}/>)}
        </div>

        {/* Machine status */}
        <SectionTitle icon="machines" title="Machine Status" subtitle="Latest upload per machine"
          right={
            <div className="flex items-center gap-4">
              <LegendDot color="#22c55e" label="Normal"  value={healthyMachines.length}/>
              <LegendDot color="#ef4444" label="Faulty"  value={faultyMachines.length}/>
              {pendingMachines.length > 0 &&
                <LegendDot color="var(--dim)" label="Pending" value={pendingMachines.length}/>}
            </div>
          }/>
        <div className="grid grid-cols-4 gap-4 mb-8">
          {(machines.length ? machines : placeholderMachines).map(m => (
            <MachineCard key={m.id} machine={m}/>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 mb-8" style={{ gridTemplateColumns:"1.55fr 1fr" }}>
          <Card className="rounded-[6px]" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
            <CardContent className="p-5">
              <SectionTitle icon="trend-up" title="Anomaly Rate" subtitle="Last 7 days · per machine"
                right={
                  <div className="flex items-center gap-3">
                    <LegendDot color="#3b82f6" label="Fan"/>
                    <LegendDot color="#60a5fa" label="Pump"/>
                    <LegendDot color="#22d3ee" label="Slider"/>
                    <LegendDot color="#a78bfa" label="Valve"/>
                  </div>
                }/>
              {dailyRaw && dailyRaw.length > 0
                ? <BarChartAnomaly data={anomalyData}/>
                : <div className="flex items-center justify-center h-[180px] text-[12px]" style={{ color:"var(--muted)" }}>
                    No data yet — run analyses to populate the chart.
                  </div>
              }
            </CardContent>
          </Card>

          <Card className="rounded-[6px]" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
            <CardContent className="p-5">
              <SectionTitle icon="shield" title="Machine Health" subtitle="Latest upload · 4 machines"/>
              <div className="flex items-center gap-6">
                <DonutHealth
                  normal={healthyMachines.length || (activeMachines.length > 0 ? 0 : 4)}
                  faulty={faultyMachines.length}
                  size={200}/>
                <div className="flex-1 flex flex-col gap-3">
                  <div className="rounded-[4px] p-3" style={{ background:"rgba(34,197,94,.06)", border:"1px solid rgba(34,197,94,.2)" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] mono uppercase tracking-[0.16em]" style={{color:"#22c55e"}}>Normal</span>
                      <span className="text-[18px] font-bold tabular-nums">{machRaw ? healthyMachines.length : "—"}</span>
                    </div>
                    <div className="text-[10.5px]" style={{color:"var(--muted)"}}>
                      {healthyMachines.length ? healthyMachines.map(m => m.id).join(" · ") : "No healthy machines yet"}
                    </div>
                  </div>
                  <div className="rounded-[4px] p-3" style={{ background:"rgba(239,68,68,.06)", border:"1px solid rgba(239,68,68,.25)" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] mono uppercase tracking-[0.16em]" style={{color:"#ef4444"}}>Faulty</span>
                      <span className="text-[18px] font-bold tabular-nums">{machRaw ? faultyMachines.length : "—"}</span>
                    </div>
                    <div className="text-[10.5px]" style={{color:"var(--muted)"}}>
                      {faultyMachines.length ? faultyMachines.map(m => `${m.name} · ${m.id}`).join(", ") : "None"}
                    </div>
                  </div>
                  <div className="text-[10.5px] mono" style={{color:"var(--dim)"}}>
                    {stats
                      ? `${stats.total} uploads · ${stats.normal} normal · ${stats.abnormal} abnormal`
                      : "Loading…"}
                    {pendingMachines.length > 0 &&
                      ` · ${pendingMachines.length} pending`}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts */}
        <Card className="rounded-[6px]" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
          <CardContent className="p-0">
            <div className="px-5 pt-5 pb-3">
              <SectionTitle icon="analyse" title="Recent Analyses" subtitle="6 most recent predictions"
                right={
                  <div className="flex items-center gap-2">
                    <Dropdown value={alertFilter} options={["All machines","Fan","Pump","Slider","Valve"]}
                      onChange={setAlertFilter} icon="filter" width={150}/>
                    <Button variant="outline" size="sm" className="h-9 text-[12px] mono gap-1.5 rounded-[5px]"
                      style={{ background:"transparent", border:"1px solid var(--border)", color:"var(--muted)" }}>
                      View all <Icon name="chevron-down" size={12}/>
                    </Button>
                  </div>
                }/>
            </div>
            <Table>
              <TableHeader>
                <TableRow style={{ background:"var(--row-tint)", borderTop:"1px solid var(--border)", borderBottom:"1px solid var(--border)" }}>
                  {["Time","Machine","Status","Confidence","Audio File",""].map((h,i)=>(
                    <TableHead key={i} className="text-[10.5px] mono uppercase tracking-[0.14em] font-semibold px-5 py-2.5"
                      style={{ color:"var(--muted)" }}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!alerts || alerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-[12.5px]" style={{ color:"var(--muted)" }}>
                      {alerts ? "No predictions yet. Upload a .wav file in Analyse." : "Loading…"}
                    </TableCell>
                  </TableRow>
                ) : alerts.map((a: HistoryRecord, i) => (
                  <TableRow key={a.id} className="row-hover" style={{ borderBottom:i<alerts.length-1?"1px solid var(--border)":"" }}>
                    <TableCell className="px-5 py-3 mono tabular-nums" style={{ color:"var(--muted)" }}>
                      <div>{a.timestamp.slice(0,10)}</div>
                      <div className="text-[11px]" style={{ color:"var(--dim)" }}>{a.timestamp.slice(11,19)}</div>
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Icon name={machineIcon(a.machine_type)} size={13} style={{ color:"var(--muted)" }}/>
                        <span className="capitalize">{a.machine_type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3">
                      <StatusBadge status={a.label === "ABNORMAL" ? "FAULTY" : "NORMAL"} size="sm" pulse={false}/>
                    </TableCell>
                    <TableCell className="px-5 py-3" style={{ width:220 }}>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1">
                          <ProgressBar value={a.confidence} color={a.label==="NORMAL"?"#22c55e":"#ef4444"} animated={false} height={4}/>
                        </div>
                        <span className="mono tabular-nums font-semibold" style={{ minWidth:50, textAlign:"right" }}>{a.confidence.toFixed(1)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 mono truncate" style={{ color:"var(--muted)", maxWidth:260 }}>
                      <div className="flex items-center gap-2 truncate">
                        <Icon name="file-audio" size={13} style={{ color:"var(--dim)" }}/>
                        <span className="truncate">{a.filename}</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-5 py-3 text-right">
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px] mono rounded-[4px] gap-1.5"
                        style={{ background:"rgba(59,130,246,.1)", color:"var(--accent-2)", border:"1px solid rgba(59,130,246,.25)" }}>
                        <Icon name="play" size={11}/> Play
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </>
  );
}
