import "server-only";
import { randomUUID } from "node:crypto";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import type { Repository } from "@/lib/server/crud/repository";
import { LOCATION_LEVEL_LABELS, LOCATION_LEVEL_PATHS, LOCATION_PARENT_LABELS, type CreateLocationDto, type LocationOption } from "../types/location.types";

const same = (left: string, right: string) => left.trim().toLocaleLowerCase() === right.trim().toLocaleLowerCase();

export class LocationPolicy implements CrudPolicy<LocationOption, CreateLocationDto> {
  readonly notFound = "الموقع مش موجود";
  readonly created = "تمت إضافة الموقع";

  constructor(private readonly locations: Repository<LocationOption>) {}

  build(dto: CreateLocationDto): LocationOption {
    return { ...dto, parentId: dto.parentId || undefined, id: randomUUID(), active: true, createdAt: new Date().toISOString() };
  }

  toChanges(dto: CreateLocationDto) {
    return { name: dto.name, level: dto.level, parentId: dto.parentId || undefined };
  }

  async validate(dto: CreateLocationDto, current?: LocationOption): Promise<Violation | null> {
    const parents = LOCATION_LEVEL_PATHS[dto.level];
    if (parents.length === 0 && dto.parentId) return { message: "المحافظة لا تحتاج لموقع رئيسي", status: 422 };
    if (parents.length > 0) {
      if (!dto.parentId) return { message: `اختار ${LOCATION_PARENT_LABELS[dto.level]}`, status: 422 };
      const parent = await this.locations.findById(dto.parentId);
      if (!parent || !parent.active || !parents.includes(parent.level)) return { message: `${LOCATION_PARENT_LABELS[dto.level]} غير صالح`, status: 422 };
    }

    const duplicate = (await this.locations.findAll()).some((item) =>
      item.id !== current?.id &&
      item.level === dto.level &&
      item.parentId === (dto.parentId || undefined) &&
      same(item.name, dto.name),
    );
    return duplicate ? { message: "الاسم ده موجود بالفعل في نفس الموقع", status: 409 } : null;
  }

  async canRemove(location: LocationOption): Promise<Violation | null> {
    const children = (await this.locations.findAll()).filter((item) => item.parentId === location.id).length;
    return children ? { message: `الموقع مرتبط بـ ${children} اختيارات فرعية، احذفها الأول`, status: 409 } : null;
  }
}
