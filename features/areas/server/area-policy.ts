import "server-only";
import { randomUUID } from "node:crypto";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import type { Repository } from "@/lib/server/crud/repository";
import type { City } from "@/features/cities/types/city.types";
import type { Area, CreateAreaDto } from "../types/area.types";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export class AreaPolicy implements CrudPolicy<Area, CreateAreaDto> {
  readonly notFound = "المنطقة مش موجودة";
  readonly created = "تمت إضافة المنطقة";

  constructor(
    private readonly areas: Repository<Area>,
    private readonly cities: Repository<City>,
  ) {}

  build(dto: CreateAreaDto): Area {
    return { ...dto, id: randomUUID(), active: true, createdAt: new Date().toISOString() };
  }

  toChanges(dto: CreateAreaDto) { return { name: dto.name, cityId: dto.cityId }; }

  // المدينة لازم تكون موجودة، والاسم مينفعش يتكرر جوه نفس المدينة
  async validate(dto: CreateAreaDto, current?: Area): Promise<Violation | null> {
    if (!(await this.cities.findById(dto.cityId))) return { message: "المدينة مش موجودة", status: 422 };
    const duplicate = (await this.areas.findAll()).some((a) => a.id !== current?.id && a.cityId === dto.cityId && same(a.name, dto.name));
    return duplicate ? { message: "المنطقة دي موجودة في نفس المدينة", status: 409 } : null;
  }

  async canRemove(): Promise<Violation | null> { return null; }
}
