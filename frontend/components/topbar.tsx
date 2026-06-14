"use client";
import { useState, useEffect } from "react";
import { Icon } from "./icons";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme";

const fmtDate = (d: Date) => d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"});

export function TopBar({ title, subtitle }: { title: string; subtitle: string }) {
  const { theme, toggle } = useTheme();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex items-center justify-between gap-6 px-8 h-[68px] sticky top-0 z-30"
      style={{ background:"var(--topbar-bg)", backdropFilter:"blur(8px)", borderBottom:"1px solid var(--border)" }}>
      <div className="flex items-baseline gap-4 min-w-0">
        <Icon name="factory" size={18} style={{ color:"var(--accent-2)" }}/>
        <div className="min-w-0">
          <div className="text-[15px] font-semibold tracking-tight whitespace-nowrap">
            FactoryGuard <span style={{color:"var(--dim)"}}>·</span>{" "}
            <span className="font-normal" style={{color:"var(--muted)"}}>{title}</span>
          </div>
          <div className="text-[11px] mono uppercase tracking-[0.14em] whitespace-nowrap" style={{ color:"var(--dim)" }}>
            Site A · Plant #4 <span style={{color:"var(--border-2)"}}>│</span> {subtitle}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 px-3 h-9 rounded-[5px] whitespace-nowrap"
          style={{ border:"1px solid var(--border)", background:"var(--panel)" }}>
          <Icon name="calendar" size={14} style={{ color:"var(--muted)" }}/>
          <span className="text-[11.5px] mono" style={{ color:"var(--muted)" }}>
            {now ? fmtDate(now) : ""}
          </span>
        </div>
        <Button variant="outline" size="icon" onClick={toggle} aria-label="Toggle theme"
          className="w-9 h-9 rounded-[5px]"
          style={{ border:"1px solid var(--border)", background:"var(--panel)", color:"var(--muted)" }}>
          <Icon name={theme==="dark" ? "sun" : "moon"} size={15}/>
        </Button>
      </div>
    </header>
  );
}
