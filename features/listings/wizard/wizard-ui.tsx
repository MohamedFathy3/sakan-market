"use client";
import type { ReactNode } from "react";
import { formatNumber } from "@/lib/number-format";

// أيقونات صغيرة بخط واحد
export const ICONS = {
  x: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  search: "M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14M20 20l-4-4",
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 7.5a2 2 0 1 1 0 4a2 2 0 1 1 0-4",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
  info: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M12 8v5M12 16.5h.01",
  pen: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  chalet: "M3 20h18M5 20V11l7-6 7 6v9M10 20v-5h4v5",
  apartment: "M5 21V4h10v17M15 9h4v12M3 21h18M8 8h4M8 12h4M8 16h4",
  villa: "M3 11l9-7 9 7M5 9.5V20h14V9.5M9 20v-5h6v5M3 20h18",
  studio: "M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-8v5",
  shop: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6M4 9a2.7 2.7 0 0 0 5.3 0a2.7 2.7 0 0 0 5.4 0a2.7 2.7 0 0 0 5.3 0",
  office: "M4 21V5l8-3v19M12 8h8v13M3 21h18M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2",
  clinic: "M4 21V6h16v15M3 21h18M12 9v6M9 12h6M9 21v-3h6v3",
  wa: "M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z",
} as const;

export function Icon({ name, size = 20 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

export function Chip({ on, children, onClick, icon, disabled, title }: { on?: boolean; children: ReactNode; onClick: () => void; icon?: keyof typeof ICONS; disabled?: boolean; title?: string }) {
  return (
    <button type="button" className={`aw-chip ${on ? "on" : ""}`} aria-pressed={!!on} onClick={onClick} disabled={disabled} title={title}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function Section({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="aw-sec">
      <div className="aw-sec-l">{label}{hint && <small>{hint}</small>}</div>
      {children}
    </div>
  );
}

// عدّاد: بيبدأ «—» لحد ما صاحب الوحدة يحدد
export function Counter({ label, hint, value, onChange, max = 50, min = 0 }: { label: string; hint?: string; value: number; onChange: (n: number) => void; max?: number; min?: number }) {
  return (
    <div className="aw-counter">
      <span><b>{label}</b>{hint && <small>{hint}</small>}</span>
      <span className="aw-counter-c">
        <button type="button" aria-label={`قلّل ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}><Icon name="minus" size={16} /></button>
        <span className="v" aria-live="polite">{value ? formatNumber(value) : "—"}</span>
        <button type="button" aria-label={`زوّد ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}><Icon name="plus" size={16} /></button>
      </span>
    </div>
  );
}

export function Tip({ kind = "warn", children }: { kind?: "warn" | "ok"; children: ReactNode }) {
  return <div className={`aw-tip ${kind}`} aria-live="polite"><Icon name={kind === "ok" ? "check" : "info"} size={18} /><span>{children}</span></div>;
}
