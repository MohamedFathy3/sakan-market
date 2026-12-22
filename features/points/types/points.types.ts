import type { z } from "zod";
import type { Role } from "@/features/auth/types/auth.types";
import type { grantPointsSchema, promoteSchema } from "../schemas/points.schema";

export type GrantPointsDto = z.infer<typeof grantPointsSchema>;
export type PromoteDto = z.infer<typeof promoteSchema>;

// حركة نقاط: إضافة أو خصم من الأدمن، أو صرف على تمييز وحدة
export interface PointsEntry {
  id: string;
  userId: string;
  amount: number; // موجب = إضافة، سالب = خصم أو صرف
  balance: number; // الرصيد بعد الحركة
  reason: string;
  byName: string;
  at: string;
  promo?: boolean; // صرف على تمييز وحدة، مش خصم من الأدمن
}

export interface PointsHolder { id: string; name: string; role: Role; phone: string; email: string; points: number; spent: number; lastAt?: string }
export interface PointsOverview { holders: PointsHolder[]; log: PointsEntry[] }
