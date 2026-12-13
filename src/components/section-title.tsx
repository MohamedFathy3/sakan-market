import type { ReactNode } from "react";

export function SectionTitle({ eyebrow, title, subtitle, action }: { eyebrow: string; title: ReactNode; subtitle: string; action?: ReactNode }) {
  return <div className="section-title"><div><p>{eyebrow} <span /></p><h2>{title}</h2><small>{subtitle}</small></div>{action}</div>;
}
