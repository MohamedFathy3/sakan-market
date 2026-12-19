import type { Activity, ActivityFilters } from "../types/activity.types";
import { durationBucket } from "../types/activity.types";

// Specification pattern: كل شرط فلتر لوحده، والترتيب منفصل عنه
export class ActivityFilter {
  constructor(private readonly filters: Partial<ActivityFilters> = {}) {}

  static isPublic(a: Activity) {
    return a.status === "approved" && a.active;
  }

  matches(a: Activity) {
    const f = this.filters;
    return (
      (!f.category || a.category === f.category) &&
      (!f.location?.length || f.location.includes(a.location)) &&
      (!f.minPrice || a.price >= f.minPrice) &&
      (!f.maxPrice || a.price <= f.maxPrice) &&
      (!f.unit?.length || f.unit.includes(a.priceUnit)) &&
      (!f.duration?.length || f.duration.includes(durationBucket(a.durationMinutes))) &&
      (!f.captain || a.captain === "yes") &&
      (!f.lifeJackets || a.lifeJackets === "yes") &&
      (!f.verified || a.verified)
    );
  }

  apply(list: Activity[]) {
    const result = list.filter((a) => this.matches(a));
    const byDate = (a: Activity, b: Activity) => b.createdAt.localeCompare(a.createdAt);
    if (this.filters.sort === "cheap") return result.sort((a, b) => a.price - b.price);
    if (this.filters.sort === "expensive") return result.sort((a, b) => b.price - a.price);
    return result.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || byDate(a, b));
  }
}
