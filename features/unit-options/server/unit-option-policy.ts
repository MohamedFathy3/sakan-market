import "server-only";
import { randomUUID } from "node:crypto";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import type { Repository } from "@/lib/server/crud/repository";
import type { CreateUnitOptionDto, UnitOption } from "../types/unit-option.types";

export class UnitOptionPolicy implements CrudPolicy<UnitOption, CreateUnitOptionDto> {
  readonly notFound = "الخيار مش موجود";
  readonly created = "تمت إضافة الخيار";

  constructor(private readonly items: Repository<UnitOption>) {}

  build(dto: CreateUnitOptionDto): UnitOption {
    return { ...dto, id: randomUUID(), active: true, createdAt: new Date().toISOString() };
  }

  toChanges(dto: CreateUnitOptionDto) {
    // لو بقت مجانية السعر القديم يتمسح
    return { ...dto, price: dto.type === "service" && !dto.free ? dto.price : undefined };
  }

  async validate(dto: CreateUnitOptionDto, current?: UnitOption): Promise<Violation | null> {
    const duplicate = (await this.items.findAll()).some((option) =>
      option.id !== current?.id &&
      !option.ownerId &&
      option.type === dto.type &&
      option.name.toLocaleLowerCase() === dto.name.toLocaleLowerCase(),
    );
    return duplicate ? { message: "الخيار ده موجود بالفعل في نفس النوع", status: 409 } : null;
  }

  async canRemove(): Promise<Violation | null> {
    return null;
  }
}
