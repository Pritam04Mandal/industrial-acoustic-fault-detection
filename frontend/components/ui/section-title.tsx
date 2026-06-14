import React from "react";
import { Icon } from "@/components/icons";
import { Separator } from "@/components/ui/separator";

interface SectionTitleProps {
  icon?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  separator?: boolean;
}

export function SectionTitle({ icon, title, subtitle, right, separator = false }: SectionTitleProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && <span style={{ color: "var(--muted)" }}><Icon name={icon} size={14} /></span>}
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold tracking-tight whitespace-nowrap">{title}</h3>
            {subtitle && (
              <div className="text-[11px] mono uppercase tracking-[0.14em] whitespace-nowrap" style={{ color: "var(--dim)" }}>
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {right && <div className="flex-shrink-0">{right}</div>}
      </div>
      {separator && <Separator className="mb-4" style={{ background: "var(--border)" }} />}
    </>
  );
}
