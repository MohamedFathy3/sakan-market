import type { Banner } from "../types/banner.types";

export type BannerEventType = "impression" | "click" | "dismissal";
type PlacementGroup = "inline" | "grid" | "float";
type SessionCounts = Record<PlacementGroup, number>;

export interface BannerEvent {
  bannerId: string;
  placement: Banner["placement"];
  type: BannerEventType;
  occurredAt: string;
}

const EVENTS_KEY = "sakan:banner-events:v1";
const COUNTS_KEY = "sakan:banner-frequency:v1";
const DISMISSED_KEY = "sakan:banner-dismissed:v1";
const CAPS: SessionCounts = { inline: 3, grid: 3, float: 1 };

function groupFor(placement: Banner["placement"]): PlacementGroup {
  return placement === "float" || placement === "grid" ? placement : "inline";
}

function readCounts(): SessionCounts {
  try {
    const value: unknown = JSON.parse(window.sessionStorage.getItem(COUNTS_KEY) ?? "{}");
    if (typeof value !== "object" || value === null) return { inline: 0, grid: 0, float: 0 };
    const counts = value as Partial<SessionCounts>;
    return {
      inline: typeof counts.inline === "number" ? counts.inline : 0,
      grid: typeof counts.grid === "number" ? counts.grid : 0,
      float: typeof counts.float === "number" ? counts.float : 0,
    };
  } catch {
    return { inline: 0, grid: 0, float: 0 };
  }
}

export function canShowBanner(placement: Banner["placement"]): boolean {
  if (typeof window === "undefined") return true;
  const group = groupFor(placement);
  return readCounts()[group] < CAPS[group];
}

export function trackBannerEvent(
  type: BannerEventType,
  bannerId: string,
  placement: Banner["placement"],
): boolean {
  if (typeof window === "undefined") return false;

  if (type === "impression") {
    const group = groupFor(placement);
    const counts = readCounts();
    if (counts[group] >= CAPS[group]) return false;
    counts[group] += 1;
    try {
      window.sessionStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
    } catch {
      // Storage may be disabled; analytics are best-effort in this frontend mock.
    }
  }

  const event: BannerEvent = { bannerId, placement, type, occurredAt: new Date().toISOString() };
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(EVENTS_KEY) ?? "[]");
    const events = Array.isArray(stored) ? (stored as BannerEvent[]) : [];
    window.localStorage.setItem(EVENTS_KEY, JSON.stringify([...events, event].slice(-500)));
  } catch {
    // Storage may be disabled; analytics are best-effort in this frontend mock.
  }
  return true;
}

export function isBannerDismissed(bannerId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(DISMISSED_KEY) ?? "[]");
    return Array.isArray(stored) && stored.includes(bannerId);
  } catch {
    return false;
  }
}

export function dismissBanner(bannerId: string, placement: Banner["placement"]): void {
  if (typeof window !== "undefined") {
    try {
      const stored: unknown = JSON.parse(window.sessionStorage.getItem(DISMISSED_KEY) ?? "[]");
      const dismissed = Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
      if (!dismissed.includes(bannerId)) dismissed.push(bannerId);
      window.sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissed));
    } catch {
      // The dismissal event is still attempted below.
    }
  }
  trackBannerEvent("dismissal", bannerId, placement);
}
