"use client";
import type { ReactElement, ReactNode } from "react";
import { ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";

export type ChartDatum = { label: string; value: number; color?: string };
export const CHART_COLORS = ["var(--primary)", "var(--accent)", "#1f9d6b", "#d64545"];

export function ChartCard({ title, description, data, footer, children }: { title: string; description?: string; data: ChartDatum[]; footer?: ReactNode; children: ReactElement }) {
  return (
    <Card className="chart-card">
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {data.some((d) => d.value > 0) ? (
        <div dir="ltr" className="chart-box">
          <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
        </div>
      ) : (
        <p className="chart-empty">مفيش بيانات لسه.</p>
      )}
      {footer}
    </Card>
  );
}

export function ChartTooltip({ format }: { format: (value: number) => string }) {
  return (
    <Tooltip
      cursor={{ fill: "rgb(15 44 69 / .06)" }}
      content={({ active, payload }) =>
        active && payload?.length ? (
          <div className="chart-tooltip" dir="rtl">
            <span>{(payload[0].payload as ChartDatum).label}</span>
            <strong>{format(Number(payload[0].value))}</strong>
          </div>
        ) : null
      }
    />
  );
}
