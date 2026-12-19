import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { Repository } from "@/lib/server/crud/repository";
import { HttpError } from "@/lib/server/errors";
import type { ApiResponse } from "@/types/api";
import { ActivityFilter } from "../domain/activity-filter";
import type { Activity, ActivityAction, ActivityFilters, CreateActivityDto } from "../types/activity.types";

const isAdmin = (user: User) => user.role === "admin";

// قواعد الأنشطة: الملكية، والمراجعة، والتوثيق
export class ActivityService {
  constructor(
    private readonly activities: Repository<Activity>,
    private readonly remoteUrl?: string,
  ) {}

  async listPublic(filters: Partial<ActivityFilters> = {}) {
    return new ActivityFilter(filters).apply((await this.source()).filter(ActivityFilter.isPublic));
  }

  async listMine(user: User) {
    return (await this.activities.findAll()).filter((a) => isAdmin(user) || a.ownerId === user.id);
  }

  async get(id: string, viewer: User | null) {
    const activity = await this.activities.findById(id);
    const canSee = activity && (ActivityFilter.isPublic(activity) || (viewer && (isAdmin(viewer) || viewer.id === activity.ownerId)));
    if (!activity || !canSee) throw HttpError.notFound("النشاط مش موجود");
    return activity;
  }

  create(user: User, dto: CreateActivityDto) {
    return this.activities.add({
      ...dto, id: randomUUID(), ownerId: user.id, ownerName: user.name, active: true, verified: false,
      status: isAdmin(user) ? "approved" : "pending", createdAt: new Date().toISOString(),
    });
  }

  async update(user: User, id: string, dto: CreateActivityDto) {
    await this.owned(user, id);
    // أي تعديل من غير الأدمن يتراجع تاني
    const review = isAdmin(user) ? {} : { status: "pending" as const, verified: false };
    return this.activities.update(id, { maxPeople: undefined, ...dto, ...review });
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
