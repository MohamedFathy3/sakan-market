import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { CreateUnitOptionDto, UnitOption } from "../types/unit-option.types";

class UnitOptionService extends BaseService<UnitOption, CreateUnitOptionDto> {
  constructor() {
    super("/unit-options");
  }

  setActive = (id: string, active: boolean) => api.patch<UnitOption>(`${this.endpoint}/${id}`, { active });
}

export const unitOptionService = new UnitOptionService();
