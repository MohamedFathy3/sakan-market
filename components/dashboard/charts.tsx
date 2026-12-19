"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { CHART_COLORS, ChartCard, ChartTooltip, type ChartDatum } from "@/components/ui/chart";

type Props = { title: string; description?: string; data: ChartDatum[]; format?: (value: number) => string };
const number = (value: number) => new Intl.NumberFormat("ar-EG").format(value);
const compact = (value: number) => new Intl.NumberFormat("ar-EG", { notation: "compact" }).format(value);
const tick = { fontSize: 12, fill: "var(--muted-foreground)", direction: "rtl" as const };

export function AreaStat({ format = number, ...props }: Props) {
  return (
    <ChartCard {...props}>
      <AreaChart data={props.data} margin={{ top: 8, right: 8, left: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="label" reversed tickLine={false} axisLine={false} tick={tick} />
        <YAxis orientation="right" allowDecimals={false} tickFormatter={compact} tickLine={false} axisLine={false} tick={tick} width={56} />
        {ChartTooltip({ format })}
        <Area dataKey="value" type="monotone" stroke="var(--primary)" strokeWidth={2.5} fill="var(--primary)" fillOpacity={0.14} />
      </AreaChart>
    </ChartCard>
  );
}

export function BarStat({ format = number, ...props }: Props) {
  return (
    <ChartCard {...props}>
      <BarChart data={props.data} margin={{ top: 8, right: 8, left: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="label" reversed tickLine={false} axisLine={false} tick={tick} interval={0} tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)} />
        <YAxis orientation="right" allowDecimals={false} tickFormatter={compact} tickLine={false} axisLine={false} tick={tick} width={40} />
        {ChartTooltip({ format })}
        <Bar dataKey="value" fill="var(--accent)" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ChartCard>
  );
}

export function DonutStat({ format = number, ...props }: Props) {
  return (
    <ChartCard {...props} footer={<Legend data={props.data} />}>
      <PieChart>
        <Pie data={props.data} dataKey="value" nameKey="label" innerRadius="55%" outerRadius="80%" paddingAngle={2} label={({ value }) => (value ? number(Number(value)) : "")}>
          {props.data.map((item, index) => <Cell key={item.label} fill={item.color ?? CHART_COLORS[index % CHART_COLORS.length]} />)}
        </Pie>
        {ChartTooltip({ format })}
      </PieChart>
    </ChartCard>
  );
}

export function Legend({ data }: { data: ChartDatum[] }) {
  return (
    <ul className="chart-legend">
      {data.map((item, index) => (
        <li key={item.label}><i style={{ background: item.color ?? CHART_COLORS[index % CHART_COLORS.length] }} />{item.label} ({number(item.value)})</li>
      ))}
    </ul>
  );
}
