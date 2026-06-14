"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const nav = [
  { href: "/",        label: "Dashboard", icon: "dashboard" },
  { href: "/analyse", label: "Analyse",   icon: "analyse"   },
  { href: "/history", label: "Reports",   icon: "history"   },
];

export function Sidebar() {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("sidebar-collapsed");
    if (saved === "true") setCollapsed(true);
  }, []);

  const toggle = () => setCollapsed(v => {
    localStorage.setItem("sidebar-collapsed", String(!v));
    return !v;
  });

  const W = collapsed ? 60 : 232;

  return (
    <aside
      className="shrink-0 h-screen sticky top-0 flex flex-col overflow-hidden"
      style={{
        width: W,
        minWidth: W,
        background: "var(--panel-2)",
        borderRight: "1px solid var(--border)",
        transition: "width .2s ease, min-width .2s ease",
      }}>

      {/* ── header ── */}
      <div className="flex items-center px-3 pt-5 pb-4" style={{ borderBottom: "1px solid var(--border)", gap: 10 }}>
        <div className="w-9 h-9 shrink-0 rounded-md flex items-center justify-center"
          style={{ background:"linear-gradient(160deg,#1e3a8a,#1e40af)", boxShadow:"inset 0 0 0 1px rgba(59,130,246,.5)" }}>
          <Icon name="shield" size={18} style={{ color:"#bfdbfe" }}/>
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold tracking-wide truncate">FactoryGuard</div>
            <div className="text-[10px] mono uppercase tracking-[0.16em]" style={{ color:"var(--muted)" }}>SCADA · v2.4.1</div>
          </div>
        )}
      </div>

      {/* ── nav ── */}
      <div className="px-2 pt-4 pb-2 flex-1">
        {!collapsed && (
          <div className="text-[10px] mono uppercase tracking-[0.18em] px-2 pb-2" style={{ color:"var(--dim)" }}>
            Monitoring
          </div>
        )}
        <nav className="flex flex-col gap-1">
          {nav.map(n => {
            const active = path === n.href;
            return (
              <Link key={n.href} href={n.href} title={collapsed ? n.label : undefined}
                className={`flex items-center rounded-[5px] ${active ? "nav-active" : ""}`}
                style={{
                  gap: collapsed ? 0 : 10,
                  padding: collapsed ? "8px 0" : "8px 10px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  color: active ? "var(--text)" : "var(--muted)",
                  transition: "background .15s, color .15s",
                }}>
                <Icon name={n.icon} size={16}
                  style={{ color: active ? "var(--accent-2)" : "inherit", flexShrink: 0 }}/>
                {!collapsed && (
                  <>
                    <span className="text-[13px] font-medium flex-1">{n.label}</span>
                    {active && <span className="mono text-[9px] tracking-widest" style={{ color:"var(--accent-2)" }}>●</span>}
                  </>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* ── bottom ── */}
      <div className="p-2" style={{ borderTop:"1px solid var(--border)" }}>

        {/* Inference engine badge */}
        <div className="rounded-[6px] flex items-center mb-3"
          style={{
            background:"rgba(59,130,246,.05)",
            border:"1px solid rgba(59,130,246,.18)",
            padding: collapsed ? "8px 0" : "8px 10px",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: collapsed ? 0 : 8,
          }}>
          <Icon name="analyse" size={15} style={{ color:"var(--accent-2)", flexShrink:0 }}/>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-semibold">Inference Engine</div>
                <div className="text-[10px] mono" style={{ color:"var(--muted)" }}>efficientnetb0</div>
              </div>
              <span className="text-[9.5px] mono px-1.5 py-[1px] rounded-[3px] shrink-0"
                style={{ background:"rgba(34,197,94,.12)", color:"#22c55e" }}>READY</span>
            </>
          )}
        </div>

        {/* User + collapse toggle */}
        <div className="flex items-center" style={{ gap: collapsed ? 0 : 8, justifyContent: collapsed ? "center" : "flex-start" }}>
          <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center"
            style={{ background:"var(--avatar-bg)", boxShadow:"inset 0 0 0 1px var(--border-2)" }}>
            <span className="text-[10px] font-semibold">DK</span>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-[11.5px] font-medium truncate">Diane Karim</div>
              <div className="text-[10px]" style={{ color:"var(--muted)" }}>Plant Manager</div>
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button onClick={toggle}
          className="w-full flex items-center justify-center mt-3 rounded-[5px] py-1.5"
          style={{
            background: "transparent",
            border: "1px solid var(--border)",
            color: "var(--dim)",
            cursor: "pointer",
            transition: "background .15s",
          }}
          onMouseEnter={e => (e.currentTarget.style.background = "var(--surface-hover-soft)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
          <Icon name={collapsed ? "chevron-right" : "chevron-left"} size={13}/>
          {!collapsed && (
            <span className="text-[10px] mono ml-1.5" style={{ color:"var(--dim)" }}>Collapse</span>
          )}
        </button>
      </div>
    </aside>
  );
}
