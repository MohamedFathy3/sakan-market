"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { listingService } from "@/services/listing.service";
import type { CreateListingDto, Moderation } from "@/types/listing";

export const useMyListings = () => useQuery({ queryKey: queryKeys.myListings, queryFn: listingService.getMine });

export const useListing = (id: string) =>
  useQuery({ queryKey: queryKeys.listing(id), queryFn: () => listingService.getById(id) });

export function useListingMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: queryKeys.listings });

  return {
    create: useMutation({ mutationFn: listingService.create, onSuccess }),
    update: useMutation({
      mutationFn: ({ id, dto }: { id: string; dto: CreateListingDto }) => listingService.update(id, dto),
      onSuccess,
    }),
    moderate: useMutation({
      mutationFn: ({ id, ...changes }: Moderation & { id: string }) => listingService.moderate(id, changes),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: listingService.remove, onSuccess }),
  };
}
