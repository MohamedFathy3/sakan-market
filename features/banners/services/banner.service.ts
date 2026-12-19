import { api } from "@/lib/api-client";
import type { Banner, CreateBannerDto } from "../types/banner.types";

export class BannerService {
  readonly key = ["/banners"] as const;
  getAll = () => api.get<Banner[]>("/banners");
  create = (dto: CreateBannerDto) => api.post<Banner>("/banners", dto);
  setActive = (id: string, active: boolean) => api.patch<Banner>(`/banners/${id}`, { active });
  update = (id: string, dto: CreateBannerDto) => api.put<Banner>(`/banners/${id}`, dto);
  remove = (id: string) => api.delete<null>(`/banners/${id}`);
  floating = () => api.get<Banner[]>("/banners/float");
}

export const bannerService = new BannerService();
