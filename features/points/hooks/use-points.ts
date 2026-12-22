"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { PromotionKind } from "../config/costs";
import { pointsService } from "../services/points.service";

export const usePointsOverview = () => useQuery({ queryKey: queryKeys.points, queryFn: pointsService.overview });

export function usePointsMutations() {
  const client = useQueryClient();
  return {
    grant: useMutation({
      mutationFn: ({ userId, amount, reason }: { userId: string; amount: number; reason?: string }) => pointsService.grant(userId, amount, reason),
      onSuccess: () => {
        client.invalidateQueries({ queryKey: queryKeys.users });
        client.invalidateQueries({ queryKey: queryKeys.points });
      },
    }),
    promote: useMutation({
      mutationFn: ({ id, kind }: { id: string; kind: PromotionKind }) => pointsService.promote(id, kind),
      onSuccess: ({ user }) => {
        client.setQueryData(queryKeys.me, user); // الرصيد الجديد
        client.invalidateQueries({ queryKey: queryKeys.listings });
        client.invalidateQueries({ queryKey: queryKeys.points });
      },
    }),
  };
}
