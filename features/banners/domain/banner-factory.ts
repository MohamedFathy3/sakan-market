import { addDays } from "@/lib/date";
import { splitLines } from "@/lib/text";
import type { Banner, CreateBannerDto } from "../types/banner.types";

// صورة واحدة، والمدة الافتراضية شهرين
export class BannerFactory {
  static fields(dto: CreateBannerDto): Omit<Banner, "id" | "active"> {
    return { ...dto, image: splitLines(dto.image)[0], to: dto.to || addDays(dto.from, 60) };
  }

  static isLive(banner: Banner, today = new Date().toISOString().slice(0, 10)) {
    return banner.active && today >= banner.from && today <= banner.to;
  }
}
