import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  icon: string;
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "ok" | "bad" | "muted";
  accent?: string;
  footer?: string;
  sparkline?: React.ReactNode;
  className?: string;
}

export function KpiCard({ icon, label, value, delta, deltaTone = "ok", accent = "#3b82f6", footer, sparkline, className }: KpiCardProps) {
  const deltaColor = deltaTone === "ok" ? "#22c55e" : deltaTone === "bad" ? "#ef4444" : "#9ca3af";
  return (
    <Card className={cn("relative overflow-hidden rounded-[6px] border-0", className)}
      style={{ background: "var(--panel)", border: "1px solid var(--border)" }}>
      {/* left accent bar */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: accent, opacity: 0.85 }} />
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="text-[10.5px] mono uppercase tracking-[0.16em]" style={{ color: "var(--muted)" }}>{label}</div>
          <div className="w-8 h-8 rounded-[4px] flex items-center justify-center"
            style={{ background: `${accent}1f`, color: accent, boxShadow: `inset 0 0 0 1px ${accent}40` }}>
            <Icon name={icon} size={15} />
          </div>
        </div>
        <div className="flex items-end gap-3">
          <div className="text-[34px] font-bold leading-none tabular-nums tracking-tight">{value}</div>
          {delta && <div className="text-[11px] mono mb-1 whitespace-nowrap" style={{ color: deltaColor }}>{delta}</div>}
        </div>
        <div className="flex items-center justify-between mt-3 gap-2">
          <div className="text-[10.5px] whitespace-nowrap" style={{ color: "var(--dim)" }}>{footer}</div>
          {sparkline}
        </div>
      </CardContent>
    </Card>
  );
}
