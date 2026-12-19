"use client";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { salesService } from "../services/sales.service";

export const useVisitStats = (enabled = true) => useQuery({ queryKey: queryKeys.visits, queryFn: salesService.visits, enabled });
