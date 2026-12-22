import { api } from "@/lib/api-client";
import type { CleaningItem, CleaningReportDto } from "../types/cleaning.types";

export class CleaningService {
  getAll = () => api.get<CleaningItem[]>("/cleaning");
  assign = (id: string, cleanerId: string | null) => api.patch<CleaningItem>(`/cleaning/${id}`, { cleanerId });
  request = (id: string, requested: boolean, tasks?: string[], notes?: string) => api.put<CleaningItem>(`/cleaning/${id}`, { requested, tasks, notes });
  done = (id: string, report: CleaningReportDto = { photos: [], checkedRules: [] }) => api.post<CleaningItem>(`/cleaning/${id}`, report);
  progress = (id: string, checked: string[]) => api.put<CleaningItem>(`/cleaning/${id}/progress`, { checked });
  returnInsurance = (id: string) => api.post<CleaningItem>(`/cleaning/${id}/insurance`, {});
}

export const cleaningService = new CleaningService();
