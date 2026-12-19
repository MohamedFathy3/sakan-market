"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { PromotionKind } from "../config/costs";
import { pointsService } from "../services/points.service";

export function usePointsMutations() {
  const client = useQueryClient();
  return {
    grant: useMutation({
      mutationFn: ({ userId, amount }: { userId: string; amount: number }) => pointsService.grant(userId, amount),
      onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.users }),
    }),
    promote: useMutation({
      mutationFn: ({ id, kind }: { id: string; kind: PromotionKind }) => pointsService.promote(id, kind),
      onSuccess: ({ user }) => {
        client.setQueryData(queryKeys.me, user); // الرصيد الجديد
        client.invalidateQueries({ queryKey: queryKeys.listings });
      },
    }),
  };
}
