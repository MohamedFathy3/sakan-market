import type { LookupChoice } from "@/components/forms/lookup-field";
import { LOCATION_LEVEL_LABELS, LOCATION_LEVELS, type LocationLevel, type LocationOption } from "../types/location.types";

type LocationPath = Partial<Record<LocationLevel, string>>;

export const describeLocation = (path: LocationPath) => LOCATION_LEVELS.map((level) => path[level]).filter(Boolean).join(" ← ");

// كل مكان من أول المدينة، ومعاه المسار بتاعه لحد المحافظة. اللي فوقه مقفول أو ممسوح مش بيظهر
export function locationChoices(locations: LocationOption[]): LookupChoice[] {
  const byId = new Map(locations.filter((location) => location.active).map((location) => [location.id, location]));
  return [...byId.values()].flatMap((location) => {
    const path: LocationPath = {};
    for (let current: LocationOption | undefined = location; current; current = byId.get(current.parentId ?? "")) {
      if (path[current.level]) return []; // حلقة في الداتا
      path[current.level] = current.name;
    }
    if (!path.governorate || !path.city) return [];
    const parents = describeLocation({ ...path, [location.level]: undefined });
    return [{
      key: location.id,
      label: location.name,
      hint: `${LOCATION_LEVEL_LABELS[location.level]} • ${parents}`,
      // المستويات اللي تحت المكان المختار بتتفضّى
      values: Object.fromEntries(LOCATION_LEVELS.map((level) => [level, path[level] ?? ""])),
    }];
  });
}
