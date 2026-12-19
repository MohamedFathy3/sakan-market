import "server-only";
import { randomUUID } from "node:crypto";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import type { Repository } from "@/lib/server/crud/repository";
import type { Area } from "@/features/areas/types/area.types";
import type { City, CreateCityDto } from "../types/city.types";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export class CityPolicy implements CrudPolicy<City, CreateCityDto> {
  readonly notFound = "المدينة مش موجودة";
  readonly created = "تمت إضافة المدينة";

  constructor(
    private readonly cities: Repository<City>,
    private readonly areas: Repository<Area>,
  ) {}

  build(dto: CreateCityDto): City {
    return { ...dto, id: randomUUID(), active: true, createdAt: new Date().toISOString() };
  }

  toChanges(dto: CreateCityDto) { return { name: dto.name }; }

  // الاسم مينفعش يتكرر
  async validate(dto: CreateCityDto, current?: City): Promise<Violation | null> {
    const duplicate = (await this.cities.findAll()).some((c) => c.id !== current?.id && same(c.name, dto.name));
    return duplicate ? { message: "المدينة دي موجودة قبل كده", status: 409 } : null;
  }

  // مينفعش تتمسح وفيها مناطق
  async canRemove(city: City): Promise<Violation | null> {
    const count = (await this.areas.findAll()).filter((a) => a.cityId === city.id).length;
    return count ? { message: `المدينة فيها ${count} منطقة، امسح المناطق الأول`, status: 409 } : null;
  }
}
