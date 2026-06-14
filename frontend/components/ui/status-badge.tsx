import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "NORMAL" | "FAULTY";
  size?: "sm" | "md";
  pulse?: boolean;
}

export function StatusBadge({ status, size = "md", pulse = true }: StatusBadgeProps) {
  const isOk = status === "NORMAL";
  const dim = size === "sm";

  return (
    <Badge
      variant="outline"
      className={cn(
        "mono font-semibold tracking-wider uppercase rounded-[3px] inline-flex items-center gap-1.5",
        dim ? "px-2 py-[3px] text-[10px]" : "px-2.5 py-1 text-[11px]",
        !isOk && pulse && "faulty-pulse"
      )}
      style={
        isOk
          ? { background: "rgba(34,197,94,.12)", color: "#22c55e", boxShadow: "inset 0 0 0 1px rgba(34,197,94,.35)", border: "none" }
          : { background: "rgba(239,68,68,.12)",  color: "#ef4444", boxShadow: "inset 0 0 0 1px rgba(239,68,68,.45)",  border: "none" }
      }
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={
          isOk
            ? { background: "#22c55e", boxShadow: "0 0 6px #22c55e" }
            : { background: "#ef4444", boxShadow: "0 0 8px #ef4444" }
        }
      />
      {status}
    </Badge>
  );
}
