"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { TopBar } from "@/components/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SectionTitle } from "@/components/ui/section-title";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { LegendDot } from "@/components/ui/legend-dot";
import { Dropdown } from "@/components/ui/dropdown";
import { Icon } from "@/components/icons";
import { LineChartPredictions } from "@/components/charts";
import { getHistory, getStats, getDailyStats, type HistoryRecord, type DailyStatRecord } from "@/lib/api";

interface LineDay { t: string; fan: number; pump: number; slider: number; valve: number; }

function buildLineData(rows: DailyStatRecord[], days: number): LineDay[] {
  const map = new Map<string, LineDay>();
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    map.set(key, { t: label, fan: 0, pump: 0, slider: 0, valve: 0 });
  }
  for (const r of rows) {
    const entry = map.get(r.day);
    if (entry) (entry as unknown as Record<string, number>)[r.machine_type] = r.total;
  }
  return Array.from(map.values());
}

const series = [
  { key:"fan",    color:"#3b82f6", label:"Fan"    },
  { key:"pump",   color:"#60a5fa", label:"Pump"   },
  { key:"slider", color:"#ef4444", label:"Slider" },
  { key:"valve",  color:"#a78bfa", label:"Valve"  },
];

const STATUS_OPTIONS = ["All", "Normal", "Abnormal"] as const;
type StatusFilter = typeof STATUS_OPTIONS[number];

function machineIcon(label: string) {
  if (label.toLowerCase().includes("slider")) return "slider";
  if (label.toLowerCase().includes("pump"))   return "pump";
  if (label.toLowerCase().includes("fan"))    return "fan";
  return "valve";
}

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const [statusFilter,  setStatusFilter]  = useState<StatusFilter>("All");
  const [machineFilter, setMachineFilter] = useState("All machines");
  const [dateFrom,      setDateFrom]      = useState<Date | undefined>(undefined);
  const [dateTo,        setDateTo]        = useState<Date | undefined>(undefined);
  const [fromOpen,      setFromOpen]      = useState(false);
  const [toOpen,        setToOpen]        = useState(false);
  const [search,        setSearch]        = useState("");
  const [page,          setPage]          = useState(1);

  const apiLabel   = statusFilter === "Normal" ? "NORMAL" : statusFilter === "Abnormal" ? "ABNORMAL" : undefined;
  const apiMachine = machineFilter === "All machines" ? undefined : machineFilter.toLowerCase();

  const { data: rows = [], isLoading, isError } = useQuery({
    queryKey: ["history", apiLabel, apiMachine],
    queryFn:  () => getHistory({ limit: 500, machine_type: apiMachine, label: apiLabel }),
  });

  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn:  getStats,
  });

  const { data: dailyRaw } = useQuery({
    queryKey: ["stats/daily", 14],
    queryFn:  () => getDailyStats(14),
  });

  const lineData = dailyRaw ? buildLineData(dailyRaw, 14) : [];

  const filtered = rows.filter(r => {
    if (search && !r.filename.toLowerCase().includes(search.toLowerCase()) &&
        !r.machine_type.toLowerCase().includes(search.toLowerCase())) return false;
    if (dateFrom) {
      const ts = new Date(r.timestamp);
      const from = new Date(dateFrom); from.setHours(0,0,0,0);
      if (ts < from) return false;
    }
    if (dateTo) {
      const ts = new Date(r.timestamp);
      const to = new Date(dateTo); to.setHours(23,59,59,999);
      if (ts > to) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goPage = (p: number) => setPage(Math.min(Math.max(1, p), totalPages));

  return (
    <>
      <TopBar title="Prediction History" subtitle="Audit log · all predictions"/>
      <div className="px-8 pt-6 pb-12">

        {/* Page header */}
        <div className="flex items-end justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight">Prediction History</h1>
            <p className="text-[12.5px] mt-0.5" style={{ color:"var(--muted)" }}>
              Browse, filter and export historical anomaly classifications across all machines.
            </p>
          </div>
          <div className="text-[11px] mono whitespace-nowrap" style={{ color:"var(--muted)" }}>
            <span className="font-semibold tabular-nums" style={{ color:"var(--text)" }}>{stats?.total ?? "—"}</span> records
            <span style={{ color:"var(--border-2)" }}> · </span>
            <span className="font-semibold" style={{ color:"#ef4444" }}>{stats?.abnormal ?? "—"}</span> abnormal
          </div>
        </div>

        {/* Filter bar */}
        <Card className="rounded-[6px] mb-5" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
          <CardContent className="p-0">
            <div className="flex items-center gap-3 p-3">
              {/* From date picker */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] mono whitespace-nowrap" style={{ color:"var(--muted)" }}>From</span>
                <Popover open={fromOpen} onOpenChange={setFromOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 px-3 text-[12px] gap-2 whitespace-nowrap rounded-[5px] min-w-[120px]"
                      style={{ background:"var(--panel-2)", border:"1px solid var(--border)", color: dateFrom ? "var(--text)" : "var(--muted)" }}>
                      <Icon name="calendar" size={13} style={{ color:"var(--muted)" }}/>
                      <span className="mono">{dateFrom ? format(dateFrom, "MMM d, yyyy") : "Start date"}</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateFrom}
                      onSelect={d => { setDateFrom(d); setPage(1); setFromOpen(false); }}
                      disabled={{ after: new Date() }}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* To date picker */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] mono whitespace-nowrap" style={{ color:"var(--muted)" }}>To</span>
                <Popover open={toOpen} onOpenChange={setToOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="h-9 px-3 text-[12px] gap-2 whitespace-nowrap rounded-[5px] min-w-[120px]"
                      style={{ background:"var(--panel-2)", border:"1px solid var(--border)", color: dateTo ? "var(--text)" : "var(--muted)" }}>
                      <Icon name="calendar" size={13} style={{ color:"var(--muted)" }}/>
                      <span className="mono">{dateTo ? format(dateTo, "MMM d, yyyy") : "End date"}</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dateTo}
                      onSelect={d => { setDateTo(d); setPage(1); setToOpen(false); }}
                      disabled={[{ after: new Date() }, ...(dateFrom ? [{ before: dateFrom }] : [])]}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {(dateFrom || dateTo) && (
                <button onClick={() => { setDateFrom(undefined); setDateTo(undefined); setPage(1); }}
                  className="text-[11px] mono opacity-60 hover:opacity-100 whitespace-nowrap"
                  style={{ color:"var(--muted)" }}>✕ clear</button>
              )}

              <Dropdown value={machineFilter} options={["All machines","Fan","Pump","Slider","Valve"]}
                onChange={v => { setMachineFilter(v); setPage(1); }} icon="machines" width={170}/>

              {/* Status segmented control */}
              <div className="flex h-9 rounded-[5px] overflow-hidden" style={{ border:"1px solid var(--border)", background:"var(--panel-2)" }}>
                {STATUS_OPTIONS.map(s => {
                  const active = statusFilter === s;
                  return (
                    <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                      className="px-3 text-[12px] flex items-center"
                      style={{
                        background: active ? (s==="Normal"?"rgba(34,197,94,.12)":s==="Abnormal"?"rgba(239,68,68,.12)":"rgba(59,130,246,.12)") : "transparent",
                        color:      active ? (s==="Normal"?"#22c55e":s==="Abnormal"?"#ef4444":"#60a5fa") : "var(--muted)",
                        borderRight: s!=="Abnormal" ? "1px solid var(--border)" : "",
                        fontWeight: active ? 600 : 400,
                      }}>
                      {s !== "All" && <span className="w-1.5 h-1.5 rounded-full mr-2" style={{ background:s==="Normal"?"#22c55e":"#ef4444" }}/>}
                      {s}
                    </button>
                  );
                })}
              </div>

              {/* Search */}
              <div className="flex-1 relative">
                <Icon name="search" size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:"var(--muted)" }}/>
                <Input
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search file name, machine type…"
                  className="h-9 pl-8 text-[12.5px] rounded-[5px] bg-transparent"
                  style={{ background:"var(--panel-2)", border:"1px solid var(--border)", color:"var(--text)" }}
                />
              </div>

              <Button className="h-9 px-3.5 text-[12px] font-medium gap-2 whitespace-nowrap rounded-[5px]"
                style={{ background:"linear-gradient(180deg,#2563eb,#1d4ed8)", border:"1px solid #1d4ed8", boxShadow:"0 0 12px rgba(59,130,246,.3)" }}>
                <Icon name="download" size={13}/> Export CSV
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-2 text-[11px] mono whitespace-nowrap"
              style={{ borderTop:"1px solid var(--border)", color:"var(--muted)", background:"var(--row-tint-2)" }}>
              <span>
                {isLoading ? "Loading…" : isError ? "Error loading data" : (
                  <>Showing <span style={{color:"var(--text)"}}>{paginated.length}</span> of {filtered.length} predictions</>
                )}
              </span>
              <span>Sorted by <span style={{color:"var(--text)"}}>Time ↓</span></span>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="rounded-[6px] mb-5" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
          <CardContent className="p-0">
            <Table className="table-fixed w-full">
              <TableHeader>
                <TableRow style={{ background:"var(--row-tint)", borderBottom:"1px solid var(--border)" }}>
                  {["Time","Machine","Result","Confidence","File name"].map((h,i)=>(
                    <TableHead key={i} className="text-[10.5px] mono uppercase tracking-[0.14em] font-semibold px-5 py-2.5"
                      style={{ color:"var(--muted)", width:"20%" }}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-[12.5px]" style={{ color:"var(--muted)" }}>
                      Loading predictions…
                    </TableCell>
                  </TableRow>
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-[12.5px]" style={{ color:"#ef4444" }}>
                      Failed to load history. Is the backend running?
                    </TableCell>
                  </TableRow>
                ) : paginated.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-[12.5px]" style={{ color:"var(--muted)" }}>
                      No predictions found.
                    </TableCell>
                  </TableRow>
                ) : paginated.map((r: HistoryRecord, i) => {
                  const isAbn = r.label === "ABNORMAL";
                  return (
                    <TableRow key={r.id} className="row-hover" style={{ borderBottom:i<paginated.length-1?"1px solid var(--border)":"" }}>
                      <TableCell className="px-5 py-3 mono tabular-nums" style={{ color:"var(--muted)" }}>
                        <div>{r.timestamp.slice(0,10)}</div>
                        <div className="text-[11px]" style={{ color:"var(--dim)" }}>{r.timestamp.slice(11,19)}</div>
                      </TableCell>
                      <TableCell className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-[4px] flex items-center justify-center"
                            style={{ background:"var(--panel-2)", border:"1px solid var(--border)", color:"var(--muted)" }}>
                            <Icon name={machineIcon(r.machine_type)} size={13}/>
                          </div>
                          <span className="capitalize">{r.machine_type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3">
                        <StatusBadge status={isAbn?"FAULTY":"NORMAL"} size="sm" pulse={false}/>
                      </TableCell>
                      <TableCell className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="flex-1"><ProgressBar value={r.confidence} color={isAbn?"#ef4444":"#22c55e"} animated={false} height={4}/></div>
                          <span className="mono tabular-nums font-semibold" style={{ minWidth:50, textAlign:"right" }}>{r.confidence.toFixed(1)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3 mono truncate" style={{ color:"var(--muted)", maxWidth:260 }}>
                        <div className="flex items-center gap-2 truncate">
                          <Icon name="file-audio" size={13} style={{ color:"var(--dim)" }}/>
                          <span className="truncate">{r.filename}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-2.5 text-[11.5px] mono"
              style={{ borderTop:"1px solid var(--border)", color:"var(--muted)", background:"var(--row-tint-2)" }}>
              <span>Page <span style={{color:"var(--text)"}}>{page}</span> of {totalPages}</span>
              <div className="flex items-center gap-1">
                {[
                  { label:"‹‹", action:() => goPage(1) },
                  { label:"‹",  action:() => goPage(page - 1) },
                  ...Array.from({length:Math.min(4,totalPages)},(_,i)=>({ label:String(i+1), action:()=>goPage(i+1) })),
                  { label:"›",  action:() => goPage(page + 1) },
                  { label:"››", action:() => goPage(totalPages) },
                ].map((p, i) => {
                  const active = p.label === String(page);
                  return (
                    <Button key={i} variant="ghost" size="sm" onClick={p.action}
                      className="min-w-[28px] h-7 px-1.5 rounded-[3px] text-[11.5px] mono"
                      style={{ background:active?"rgba(59,130,246,.15)":"transparent", color:active?"var(--accent-2)":"var(--muted)", border:`1px solid ${active?"rgba(59,130,246,.3)":"transparent"}` }}>
                      {p.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Line chart */}
        <Card className="rounded-[6px]" style={{ background:"var(--panel)", border:"1px solid var(--border)" }}>
          <CardContent className="p-5">
            <SectionTitle icon="trend-up" title="Predictions Over Time" subtitle="14 days · grouped by machine"
              right={<div className="flex items-center gap-3">{series.map(s=><LegendDot key={s.key} color={s.color} label={s.label}/>)}</div>}/>
            {lineData.length >= 2
              ? <LineChartPredictions data={lineData as unknown as Record<string,unknown>[]} series={series}/>
              : <div className="flex items-center justify-center h-[200px] text-[12px]" style={{ color:"var(--muted)" }}>
                  No data yet — run analyses to populate the chart.
                </div>
            }
          </CardContent>
        </Card>

      </div>
    </>
  );
}
