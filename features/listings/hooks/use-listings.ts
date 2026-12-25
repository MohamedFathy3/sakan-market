"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { listingService } from "../services/listing.service";
import type { CreateListingDto, ListingSettings, Moderation } from "../types/listing.types";

export const useMyListings = () => useQuery({ queryKey: queryKeys.myListings, queryFn: () => listingService.getMine() });
// الوحدات اللي السيلز والبروكر بيسوّقوها بلينكاتهم
export const useMarketListings = () => useQuery({ queryKey: queryKeys.marketListings, queryFn: () => listingService.getMarket() });

export const useListing = (id: string) =>
  useQuery({ queryKey: queryKeys.listing(id), queryFn: () => listingService.getById(id) });

export function useListingMutations() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: queryKeys.listings });

  return {
    create: useMutation({ mutationFn: (dto: CreateListingDto) => listingService.create(dto), onSuccess }),
    update: useMutation({
      mutationFn: ({ id, dto }: { id: string; dto: CreateListingDto }) => listingService.update(id, dto),
      onSuccess,
    }),
    moderate: useMutation({
      mutationFn: ({ id, ...changes }: Moderation & { id: string }) => listingService.moderate(id, changes),
      onSuccess,
    }),
    settings: useMutation({
      mutationFn: ({ id, ...changes }: ListingSettings & { id: string }) => listingService.saveSettings(id, changes),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (id: string) => listingService.remove(id), onSuccess }),
  };
}
