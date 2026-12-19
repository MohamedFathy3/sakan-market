import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { Area, CreateAreaDto } from "../types/area.types";

export class AreaService extends BaseService<Area, CreateAreaDto> {
  constructor() {
    super("/areas");
  }

  setActive = (id: string, active: boolean) => api.patch<Area>(`${this.endpoint}/${id}`, { active });
}

export const areaService = new AreaService();
