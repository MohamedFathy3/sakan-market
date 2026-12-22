"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { userService } from "../services/user.service";

export const useUsers = (enabled = true) => useQuery({ queryKey: queryKeys.users, queryFn: userService.getAll, enabled });

export function useUserMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: queryKeys.users });
  return {
    create: useMutation({ mutationFn: userService.create, onSuccess }),
    reviewIdentity: useMutation({ mutationFn: ({ id, status, note }: { id: string; status: "verified" | "rejected"; note?: string }) => userService.reviewIdentity(id, status, note), onSuccess }),
    setDiscount: useMutation({ mutationFn: ({ id, discount }: { id: string; discount: number }) => userService.setDiscount(id, discount), onSuccess }),
  };
}
