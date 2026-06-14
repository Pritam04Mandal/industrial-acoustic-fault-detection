"use client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface DropdownProps {
  value: string;
  options: string[];
  onChange: (v: string) => void;
  icon?: string;
  width?: number;
  className?: string;
}

export function Dropdown({ value, options, onChange, icon, width, className }: DropdownProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn("h-9 rounded-[5px] text-[12.5px] gap-2 px-3", className)}
        style={{
          width,
          background: "var(--panel)",
          border: "1px solid var(--border)",
          color: "var(--text)",
        }}
      >
        {icon && <Icon name={icon} size={13} style={{ color: "var(--muted)", flexShrink: 0 }} />}
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border-2)",
          boxShadow: "var(--dropdown-shadow)",
          borderRadius: "5px",
        }}
      >
        {options.map((o) => (
          <SelectItem
            key={o}
            value={o}
            className="text-[12.5px] cursor-pointer rounded-[3px]"
            style={{ color: "var(--text)" }}
          >
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
