"use client";
import { useToggleable } from "@/hooks/use-toggleable";
import { promoService } from "../services/promo.service";

export const usePromos = () => useToggleable(promoService);
