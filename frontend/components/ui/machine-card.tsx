import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/icons";
import { StatusBadge } from "./status-badge";
import { ProgressBar } from "./progress-bar";
import { Waveform } from "@/components/charts";
import { Separator } from "@/components/ui/separator";

export interface Machine {
  id: string;
  name: string;
  icon: string;
  status: "NORMAL" | "FAULTY";
  confidence: number;
  lastChecked: string;
  samples: number;
  seed: number;
}

export function MachineCard({ machine }: { machine: Machine }) {
  const hasData = machine.samples > 0;
  const isOk    = machine.status === "NORMAL";
  const color   = !hasData ? "var(--muted)" : isOk ? "#22c55e" : "#ef4444";
  const borderColor = !hasData
    ? "var(--border)"
    : isOk ? "var(--border)" : "rgba(239,68,68,.4)";

  return (
    <Card className="relative overflow-hidden rounded-[6px] border-0"
      style={{ background: "var(--panel)", border: `1px solid ${borderColor}` }}>
      {hasData && !isOk && (
        <div className="absolute inset-0 pointer-events-none glow-pulse"
          style={{ boxShadow: "inset 0 0 32px rgba(239,68,68,.18)" }} />
      )}
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[5px] flex items-center justify-center"
              style={{
                background: hasData ? `${color}1f` : "var(--panel-2)",
                color: hasData ? color : "var(--dim)",
                boxShadow: hasData ? `inset 0 0 0 1px ${color}55` : "inset 0 0 0 1px var(--border)",
              }}>
              <Icon name={machine.icon} size={18} />
            </div>
            <div>
              <div className="text-[14px] font-semibold tracking-tight">{machine.name}</div>
              <div className="text-[10px] mono uppercase tracking-[0.16em]" style={{ color: "var(--dim)" }}>{machine.id}</div>
            </div>
          </div>
          {hasData
            ? <StatusBadge status={machine.status} size="sm" />
            : <span className="text-[10px] mono px-2 py-0.5 rounded-[3px]"
                style={{ background: "var(--panel-2)", color: "var(--dim)", border: "1px solid var(--border)" }}>
                PENDING
              </span>
          }
        </div>

        <div className="mb-3">
          <Waveform seed={machine.seed} color={hasData ? color : "var(--dim)"} height={42} />
        </div>

        {hasData
          ? <ProgressBar value={machine.confidence} color={color} label="Confidence" />
          : <div className="flex items-center justify-between text-[11px] mono py-1"
              style={{ color: "var(--dim)" }}>
              <span>Confidence</span>
              <span>No predictions yet</span>
            </div>
        }

        <Separator className="my-4" style={{ background: "var(--border)", opacity: 0.5 }} />

        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[9.5px] mono uppercase tracking-[0.14em] whitespace-nowrap" style={{ color: "var(--dim)" }}>Analysed</div>
            <div className="text-[11px] mono whitespace-nowrap mt-0.5" style={{ color: hasData ? "inherit" : "var(--dim)" }}>
              {machine.lastChecked}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9.5px] mono uppercase tracking-[0.14em] whitespace-nowrap" style={{ color: "var(--dim)" }}>Uploads</div>
            <div className="text-[11px] mono whitespace-nowrap mt-0.5 tabular-nums">{machine.samples.toLocaleString()}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
