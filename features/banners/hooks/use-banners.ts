"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToggleable } from "@/hooks/use-toggleable";
import { bannerService } from "../services/banner.service";
import type { CreateBannerDto } from "../types/banner.types";

export function useBanners() {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: bannerService.key });
  return {
    ...useToggleable(bannerService),
    update: useMutation({ mutationFn: ({ id, dto }: { id: string; dto: CreateBannerDto }) => bannerService.update(id, dto), onSuccess }),
    remove: useMutation({ mutationFn: bannerService.remove, onSuccess }),
  };
}
