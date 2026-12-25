import "server-only";
import { randomUUID } from "node:crypto";
import { getSessionUser } from "@/features/auth/server";
import { CrudController } from "@/lib/server/crud/crud-controller";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { ok } from "@/lib/server/http";
import { store } from "@/lib/server/store";
import { activityTypeSchema } from "../schemas/activity-type.schema";
import type { ActivityType, CreateActivityTypeDto } from "../types/activity-type.types";

const types = new InMemoryRepository(() => store.activityTypes);
const usedBy = (id: string) => store.activities.filter((a) => a.category === id).length;

class ActivityTypePolicy implements CrudPolicy<ActivityType, CreateActivityTypeDto> {
  readonly notFound = "النوع مش موجود";
  readonly created = "اتضاف النوع";

  build(dto: CreateActivityTypeDto): ActivityType {
    return { ...dto, id: randomUUID(), active: true, createdAt: new Date().toISOString() };
  }

  toChanges(dto: CreateActivityTypeDto) {
    return dto;
  }

  async validate(dto: CreateActivityTypeDto, current?: ActivityType): Promise<Violation | null> {
    const same = store.activityTypes.some((t) => t.id !== current?.id && t.name.trim().toLocaleLowerCase() === dto.name.toLocaleLowerCase());
    return same ? { message: "النوع ده موجود بالفعل", status: 409 } : null;
  }

  // نوع عليه أنشطة مايتمسحش: يتوقف بدل كده
  async canRemove(type: ActivityType): Promise<Violation | null> {
    const count = usedBy(type.id);
    return count ? { message: `فيه ${count} نشاط من النوع ده. اوقفه بدل ما تمسحه`, status: 409 } : null;
  }
}

export const activityTypeController = new CrudController(types, activityTypeSchema, new ActivityTypePolicy(), ["admin"]);

// الكل بيشوف الأنواع المفعّلة (عشان خانة «النوع» والفلاتر)، والأدمن بيشوف الكل ومعاهم عدد الأنشطة
export async function listActivityTypes() {
  const user = await getSessionUser();
  if (user?.role === "admin") return ok(store.activityTypes.map((t) => ({ ...t, used: usedBy(t.id) })));
  return ok(store.activityTypes.filter((t) => t.active));
}

export const activityTypesNow = () => store.activityTypes;
