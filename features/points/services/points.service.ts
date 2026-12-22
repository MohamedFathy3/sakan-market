import { api } from "@/lib/api-client";
import type { User } from "@/features/auth/types/auth.types";
import type { PromotionKind } from "../config/costs";
import type { PointsOverview } from "../types/points.types";

export class PointsService {
  overview = () => api.get<PointsOverview>("/points");
  grant = (userId: string, amount: number, reason?: string) => api.post<User>(`/users/${userId}/points`, { amount, reason });
  promote = (listingId: string, kind: PromotionKind) => api.post<{ user: User; cost: number }>(`/listings/${listingId}/promote`, { kind });
}

export const pointsService = new PointsService();
