import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatNumber } from "@/lib/number-format";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
export const formatPrice = (n: number) => `${formatNumber(n)} جنيه`;

export function whatsappUrl({ id, title, contactPhone }: { id: string; title: string; contactPhone: string }, siteUrl: string, ref?: string, extra: string[] = []) {
  const message = [`مهتم بالإعلان: ${title}`, ...extra, `${siteUrl}/listings/${id}`, ...(ref ? [`كود المسوق: ${ref.slice(0, 40)}`] : [])].join("\n");
  return `https://wa.me/2${contactPhone}?text=${encodeURIComponent(message)}`;
}

export function timeAgo(date: string) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
  const format = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });
  if (days < 30) return format.format(-days, "day");
  if (days < 365) return format.format(-Math.floor(days / 30), "month");
  return format.format(-Math.floor(days / 365), "year");
}

export const formatDate = (date: string) => new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));

export const formatDateTime = (iso?: string) =>
  iso ? `${formatDate(iso)} ${new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })}` : "";
