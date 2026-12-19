import "server-only";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { BannerFactory } from "../domain/banner-factory";
import { bannerSchema } from "../schemas/banner.schema";
import type { Banner } from "../types/banner.types";
import { BannerPolicy } from "./banner-policy";

const banners = new InMemoryRepository(() => store.banners);

export const bannerController = new CrudController(banners, bannerSchema, new BannerPolicy(), ["admin"]);

export const liveBanners = (placement: Banner["placement"]) =>
  store.banners.filter((b) => b.placement === placement && BannerFactory.isLive(b));
