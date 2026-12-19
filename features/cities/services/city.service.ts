import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { City, CreateCityDto } from "../types/city.types";

export class CityService extends BaseService<City, CreateCityDto> {
  constructor() {
    super("/cities");
  }

  setActive = (id: string, active: boolean) => api.patch<City>(`${this.endpoint}/${id}`, { active });
}

export const cityService = new CityService();
