"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// أي service فيه الـ CRUD ده يشتغل مع الـ hook ده (structural typing، من غير ما نربطه بنوع معين)
export interface CrudService<T, Dto> {
  getAll: () => Promise<T[]>;
  create: (dto: Dto) => Promise<T>;
  update: (id: string, dto: Dto) => Promise<T>;
  remove: (id: string) => Promise<null>;
  setActive: (id: string, active: boolean) => Promise<T>;
}

export function useCrud<T, Dto>(key: readonly string[], service: CrudService<T, Dto>) {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: key });
  return {
    query: useQuery({ queryKey: key, queryFn: () => service.getAll() }),
    create: useMutation({ mutationFn: (dto: Dto) => service.create(dto), onSuccess }),
    update: useMutation({ mutationFn: ({ id, dto }: { id: string; dto: Dto }) => service.update(id, dto), onSuccess }),
    remove: useMutation({ mutationFn: (id: string) => service.remove(id), onSuccess }),
    toggle: useMutation({ mutationFn: ({ id, active }: { id: string; active: boolean }) => service.setActive(id, active), onSuccess }),
  };
}
