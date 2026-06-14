import React from "react";

interface IconProps {
  name: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
}

export function Icon({ name, size = 16, className = "", style = {}, strokeWidth = 1.75 }: IconProps) {
  const common = {
    width: size, height: size, viewBox: "0 0 24 24",
    fill: "none" as const, stroke: "currentColor", strokeWidth,
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    className, style,
  };
  switch (name) {
    case "dashboard": return <svg {...common}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>;
    case "analyse":   return <svg {...common}><path d="M3 12h3l2-6 4 12 2-6h7"/></svg>;
    case "history":   return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/></svg>;
    case "settings":  return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
    case "alerts":    return <svg {...common}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>;
    case "machines":  return <svg {...common}><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M7 9V5h10v4"/><path d="M7 14h2M11 14h2M15 14h2M7 18h2M11 18h2M15 18h2"/></svg>;
    case "healthy":   return <svg {...common}><path d="m4 12 5 5L20 6"/></svg>;
    case "faulty":    return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>;
    case "fan":       return <svg {...common}><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8c0-3 1-5.8 3.4-5.8 1.6 0 2.6 1.2 2.6 2.8 0 2.4-2.6 4-6 4z"/><path d="M14.2 12c3 0 5.8 1 5.8 3.4 0 1.6-1.2 2.6-2.8 2.6-2.4 0-4-2.6-4-6z"/><path d="M12 14.2c0 3-1 5.8-3.4 5.8-1.6 0-2.6-1.2-2.6-2.8 0-2.4 2.6-4 6-4z"/><path d="M9.8 12c-3 0-5.8-1-5.8-3.4 0-1.6 1.2-2.6 2.8-2.6 2.4 0 4 2.6 4 6z"/></svg>;
    case "pump":      return <svg {...common}><circle cx="12" cy="13" r="5"/><path d="M12 8V4"/><path d="M9 4h6"/><path d="M17 13h3"/><path d="M9 13H4"/></svg>;
    case "slider":    return <svg {...common}><path d="M3 8h12"/><circle cx="17" cy="8" r="2"/><path d="M21 16H9"/><circle cx="7" cy="16" r="2"/></svg>;
    case "valve":     return <svg {...common}><circle cx="12" cy="12" r="3"/><path d="M12 9V5"/><path d="M12 15v4"/><path d="M9 12H5"/><path d="M15 12h4"/><path d="M8 8l-2-2M16 16l2 2M16 8l2-2M8 16l-2 2"/></svg>;
    case "upload":    return <svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/></svg>;
    case "play":      return <svg {...common}><path d="M6 4l14 8-14 8z"/></svg>;
    case "wave":      return <svg {...common}><path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h0"/></svg>;
    case "filter":    return <svg {...common}><path d="M3 5h18M6 12h12M10 19h4"/></svg>;
    case "calendar":  return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>;
    case "download":  return <svg {...common}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>;
    case "chevron-down":  return <svg {...common}><path d="m6 9 6 6 6-6"/></svg>;
    case "chevron-left":  return <svg {...common}><path d="m15 18-6-6 6-6"/></svg>;
    case "chevron-right": return <svg {...common}><path d="m9 18 6-6-6-6"/></svg>;
    case "search":    return <svg {...common}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>;
    case "eye":       return <svg {...common}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>;
    case "bell":      return <svg {...common}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>;
    case "factory":   return <svg {...common}><path d="M3 21V10l5 3V10l5 3V6l8 5v10z"/><path d="M9 21v-4M14 21v-4M19 21v-4"/></svg>;
    case "shield":    return <svg {...common}><path d="M12 3 4 6v6c0 4.5 3.4 8.4 8 9 4.6-.6 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>;
    case "x":         return <svg {...common}><path d="M18 6 6 18M6 6l12 12"/></svg>;
    case "refresh":   return <svg {...common}><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>;
    case "file-audio":return <svg {...common}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 14v4M11 12v8M14 14v4"/></svg>;
    case "trend-up":  return <svg {...common}><path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>;
    case "sun":       return <svg {...common}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/></svg>;
    case "moon":      return <svg {...common}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>;
    default:          return null;
  }
}
