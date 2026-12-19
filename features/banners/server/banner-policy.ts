import "server-only";
import { randomUUID } from "node:crypto";
import type { CrudPolicy, Violation } from "@/lib/server/crud/crud-policy";
import { BannerFactory } from "../domain/banner-factory";
import type { Banner, CreateBannerDto } from "../types/banner.types";

export class BannerPolicy implements CrudPolicy<Banner, CreateBannerDto> {
  readonly notFound = "الإعلان مش موجود";
  readonly created = "تمت الإضافة";

  build(dto: CreateBannerDto): Banner {
    return { ...BannerFactory.fields(dto), id: randomUUID(), active: true };
  }

  toChanges(dto: CreateBannerDto) { return BannerFactory.fields(dto); }

  async validate(dto: CreateBannerDto): Promise<Violation | null> {
    const { from, to } = BannerFactory.fields(dto);
    return to < from ? { message: "تاريخ النهاية قبل البداية", status: 422 } : null;
  }

  async canRemove(): Promise<Violation | null> { return null; }
}
