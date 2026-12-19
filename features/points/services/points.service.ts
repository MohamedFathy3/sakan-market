import { api } from "@/lib/api-client";
import type { User } from "@/features/auth/types/auth.types";
import type { PromotionKind } from "../config/costs";

export class PointsService {
  grant = (userId: string, amount: number) => api.post<User>(`/users/${userId}/points`, { amount });
  promote = (listingId: string, kind: PromotionKind) => api.post<{ user: User; cost: number }>(`/listings/${listingId}/promote`, { kind });
}

export const pointsService = new PointsService();
