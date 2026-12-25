"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { CleaningReportDto } from "../types/cleaning.types";
import { cleaningService } from "@/features/cleaning/services/cleaning.service";

export const useCleaning = () => useQuery({ queryKey: queryKeys.cleaning, queryFn: cleaningService.getAll });
export const useCleanerHistory = () => useQuery({ queryKey: queryKeys.cleaningHistory, queryFn: cleaningService.getHistory });

export function useCleaningMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: queryKeys.cleaning });
  return {
    assign: useMutation({ mutationFn: ({ id, cleanerId }: { id: string; cleanerId: string | null }) => cleaningService.assign(id, cleanerId), onSuccess }),
    request: useMutation({ mutationFn: ({ id, requested, tasks, notes }: { id: string; requested: boolean; tasks?: string[]; notes?: string }) => cleaningService.request(id, requested, tasks, notes), onSuccess }),
    done: useMutation({ mutationFn: ({ id, report }: { id: string; report?: CleaningReportDto }) => cleaningService.done(id, report), onSuccess }),
    returnInsurance: useMutation({ mutationFn: cleaningService.returnInsurance, onSuccess }),
  };
}
