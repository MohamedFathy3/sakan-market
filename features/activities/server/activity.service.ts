import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { Repository } from "@/lib/server/crud/repository";
import { HttpError } from "@/lib/server/errors";
import type { ApiResponse } from "@/types/api";
import type { LocationOption } from "@/features/locations/types/location.types";
import type { ActivityType } from "@/features/activity-types/types/activity-type.types";
import { ActivityFilter, type PlacePath } from "../domain/activity-filter";
import type { Activity, ActivityAction, ActivityFilters, CreateActivityDto } from "../types/activity.types";

const isAdmin = (user: User) => user.role === "admin";

// قواعد الأنشطة: الملكية، والمراجعة، والتوثيق
export class ActivityService {
  constructor(
    private readonly activities: Repository<Activity>,
    private readonly remoteUrl?: string,
    private readonly locations: () => LocationOption[] = () => [],
    private readonly types: () => ActivityType[] = () => [],
  ) {}

  // اسم النوع بيتجاب من «أنواع الأنشطة» عشان لو الأدمن غيّر الاسم يتغير في كل حتة
  private named = (a: Activity): Activity => ({ ...a, categoryName: this.types().find((t) => t.id === a.category)?.name ?? "نشاط" });

  // النوع لازم يكون موجود ومفعّل. في التعديل مسموح يفضل على نوعه القديم حتى لو اتوقف
  private checkType(category: string, current?: string) {
    const type = this.types().find((t) => t.id === category);
    if (!type || (!type.active && category !== current)) throw HttpError.invalid("اختار نوع نشاط من القايمة");
  }

  // الأنواع اللي تظهر في فلاتر صفحة الأنشطة
  activeTypes() {
    return this.types().filter((t) => t.active).sort((x, y) => x.createdAt.localeCompare(y.createdAt));
  }

  async listPublic(filters: Partial<ActivityFilters> = {}) {
    return new ActivityFilter(filters, this.placePath).apply((await this.source()).filter(ActivityFilter.isPublic).map((a) => this.named(this.withPlace(a))));
  }

  // مسار أي مكان بالاسم والمستوى: المحافظة والمدينة اللي هو جواهم
  placePath: PlacePath = (level, name) => {
    const all = this.locations().filter((l) => l.active);
    const hit = all.find((l) => l.level === level && l.name === name);
    const path: ReturnType<PlacePath> = {};
    for (let at = hit; at && !path[at.level]; at = all.find((l) => l.id === at!.parentId)) path[at.level] = at.name;
    return path;
  };

  // الأنشطة القديمة متسجل ليها اسم مكان بس: المسار بيتجاب من شجرة الأماكن
  private withPlace(a: Activity): Activity {
    if (a.governorate) return a;
    const all = this.locations().filter((l) => l.active);
    const hit = all.find((l) => l.name.trim() === a.location.trim());
    if (!hit) return a;
    const path: Partial<Record<LocationOption["level"], string>> = {};
    for (let at: LocationOption | undefined = hit; at && !path[at.level]; at = all.find((l) => l.id === at!.parentId)) path[at.level] = at.name;
    return { ...a, ...path };
  }

  async listMine(user: User) {
    return (await this.activities.findAll()).filter((a) => isAdmin(user) || a.ownerId === user.id).map(this.named);
  }

  async get(id: string, viewer: User | null) {
    const activity = await this.activities.findById(id);
    const canSee = activity && (ActivityFilter.isPublic(activity) || (viewer && (isAdmin(viewer) || viewer.id === activity.ownerId)));
    if (!activity || !canSee) throw HttpError.notFound("النشاط مش موجود");
    return this.named(activity);
  }

  async create(user: User, dto: CreateActivityDto) {
    this.checkType(dto.category);
    return this.named(await this.activities.add({
      ...dto, id: randomUUID(), ownerId: user.id, ownerName: user.name, active: true, verified: false,
      status: isAdmin(user) ? "approved" : "pending", createdAt: new Date().toISOString(),
    }));
  }

  async update(user: User, id: string, dto: CreateActivityDto) {
    const current = await this.owned(user, id);
    this.checkType(dto.category, current.category);
    // أي تعديل من غير الأدمن يتراجع تاني
    const review = isAdmin(user) ? {} : { status: "pending" as const, verified: false };
    return this.named(await this.activities.update(id, { maxPeople: undefined, governorate: undefined, city: undefined, zone: undefined, village: undefined, phase: undefined, ...dto, ...review }));
  }

  async act(user: User, id: string, action: ActivityAction) {
    await this.owned(user, id);
    const { active, ...review } = action;
    if (Object.keys(review).length && !isAdmin(user)) throw HttpError.forbidden("المراجعة والتوثيق للأدمن بس");
    return this.activities.update(id, { ...review, ...(active !== undefined && { active }) });
  }

  async remove(user: User, id: string) {
    await this.owned(user, id);
    await this.activities.remove(id);
  }

  private async owned(user: User, id: string) {
    const activity = await this.activities.findById(id);
    if (!activity) throw HttpError.notFound("النشاط مش موجود");
    if (!isAdmin(user) && activity.ownerId !== user.id) throw HttpError.forbidden();
    return activity;
  }

  private async source(): Promise<Activity[]> {
    if (!this.remoteUrl) return this.activities.findAll();
    const res = await fetch(`${this.remoteUrl}/activities`, { next: { revalidate: 60 } });
    return res.ok ? (((await res.json()) as ApiResponse<Activity[]>).data ?? []) : [];
  }
}
