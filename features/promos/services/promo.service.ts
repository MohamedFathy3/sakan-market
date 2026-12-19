import { api } from "@/lib/api-client";
import type { CreatePromoDto, Promo } from "../types/promo.types";

export interface PromoCheckDto { code: string; listingId: string; checkIn: string; checkOut: string }

export class PromoService {
  readonly key = ["/promos"] as const;
  getAll = () => api.get<Promo[]>("/promos");
  create = (dto: CreatePromoDto) => api.post<Promo>("/promos", dto);
  setActive = (id: string, active: boolean) => api.patch<Promo>(`/promos/${id}`, { active });
  check = (dto: PromoCheckDto) => api.post<{ code: string; discount: number }>("/promos/check", dto);
}

export const promoService = new PromoService();
