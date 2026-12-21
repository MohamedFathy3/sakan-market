import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { CreateLocationDto, LocationOption } from "../types/location.types";

class LocationService extends BaseService<LocationOption, CreateLocationDto> {
  constructor() {
    super("/locations");
  }

  setActive = (id: string, active: boolean) => api.patch<LocationOption>(`${this.endpoint}/${id}`, { active });
}

export const locationService = new LocationService();
