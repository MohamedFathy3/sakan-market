import type { LookupChoice } from "@/components/forms/lookup-field";
import { LOCATION_LEVEL_LABELS, LOCATION_LEVELS, type LocationLevel, type LocationOption } from "../types/location.types";

type LocationPath = Partial<Record<LocationLevel, string>>;

export const describeLocation = (path: LocationPath) => LOCATION_LEVELS.map((level) => path[level]).filter(Boolean).join(" ← ");

// كل مكان من أول المدينة، ومعاه المسار بتاعه لحد المحافظة. اللي فوقه مقفول أو ممسوح مش بيظهر
// wholeArea: يزود اختيار «كل المحافظة» و«كل المدينة» (للأنشطة اللي بتغطي المكان كله)
export function locationChoices(locations: LocationOption[], { wholeArea = false } = {}): LookupChoice[] {
  const byId = new Map(locations.filter((location) => location.active).map((location) => [location.id, location]));
  return [...byId.values()].flatMap((location) => {
    const path: LocationPath = {};
    for (let current: LocationOption | undefined = location; current; current = byId.get(current.parentId ?? "")) {
      if (path[current.level]) return []; // حلقة في الداتا
      path[current.level] = current.name;
    }
    if (wholeArea && location.level === "governorate") {
      return [{ key: `${location.id}-all`, label: `كل محافظة ${location.name}`, hint: "كل المدن والمناطق اللي فيها", values: { ...Object.fromEntries(LOCATION_LEVELS.map((level) => [level, ""])), governorate: location.name } }];
    }
    if (!path.governorate || !path.city) return [];
    const parents = describeLocation({ ...path, [location.level]: undefined });
    if (wholeArea && location.level === "city") {
      return [{
        key: `${location.id}-all`,
        label: `كل مدينة ${location.name}`,
        hint: `كل المناطق اللي فيها • ${parents}`,
        values: Object.fromEntries(LOCATION_LEVELS.map((level) => [level, path[level] ?? ""])),
      }];
    }
    return [{
      key: location.id,
      label: location.name,
      hint: `${LOCATION_LEVEL_LABELS[location.level]} • ${parents}`,
      // المستويات اللي تحت المكان المختار بتتفضّى
      values: Object.fromEntries(LOCATION_LEVELS.map((level) => [level, path[level] ?? ""])),
    }];
  });
}
