import type { ChartDatum } from "@/components/ui/chart";

// تجميع عناصر حسب مفتاح، لشكل الرسومات (دونات/أعمدة)
export function countBy<T>(items: T[], labels: Record<string, string>, key: (item: T) => string, colors: Record<string, string> = {}): ChartDatum[] {
  return Object.entries(labels).map(([id, label]) => ({ value: items.filter((item) => key(item) === id).length, label, color: colors[id] }));
}
