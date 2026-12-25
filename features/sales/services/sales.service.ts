import { api } from "@/lib/api-client";
import type { SalesAvailability, VisitDto, VisitStats } from "../types/sales.types";

export class SalesService {
  visits = () => api.get<VisitStats>("/visits");
  track = (dto: VisitDto) => api.post<null>("/visits", dto);
  pick = (listingId: string, picked: boolean) => api.patch<string[]>("/me/picks", { listingId, picked });
  availability = () => api.get<SalesAvailability>("/sales/availability");
}

export const salesService = new SalesService();
