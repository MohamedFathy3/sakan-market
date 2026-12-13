import { api } from "@/lib/api-client";

export class BaseService<T, CreateDto, UpdateDto = CreateDto> {
  constructor(protected readonly endpoint: string) {}

  getAll = (params?: object) => api.get<T[]>(this.endpoint, params);
  getById = (id: string) => api.get<T>(`${this.endpoint}/${id}`);
  create = (dto: CreateDto) => api.post<T>(this.endpoint, dto);
  update = (id: string, dto: UpdateDto) => api.put<T>(`${this.endpoint}/${id}`, dto);
  remove = (id: string) => api.delete<null>(`${this.endpoint}/${id}`);
}
