"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { activityService } from "@/features/activities/services/activity.service";
import type { ActivityAction, CreateActivityDto } from "@/features/activities/types/activity.types";

export const useMyActivities = () => useQuery({ queryKey: [...queryKeys.activities, "mine"], queryFn: activityService.getMine });

export function useActivityMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: queryKeys.activities });
  return {
    create: useMutation({ mutationFn: activityService.create, onSuccess }),
    update: useMutation({ mutationFn: ({ id, dto }: { id: string; dto: CreateActivityDto }) => activityService.update(id, dto), onSuccess }),
    act: useMutation({ mutationFn: ({ id, ...changes }: ActivityAction & { id: string }) => activityService.act(id, changes), onSuccess }),
    remove: useMutation({ mutationFn: activityService.remove, onSuccess }),
  };
}
