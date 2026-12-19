"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface Service<T, Dto> {
  key: readonly string[];
  getAll: () => Promise<T[]>;
  create: (dto: Dto) => Promise<T>;
  setActive: (id: string, active: boolean) => Promise<T>;
}

export function useToggleable<T, Dto>(service: Service<T, Dto>) {
  const client = useQueryClient();
  const onSuccess = () => client.invalidateQueries({ queryKey: service.key });
  return {
    query: useQuery({ queryKey: service.key, queryFn: service.getAll }),
    create: useMutation({ mutationFn: service.create, onSuccess }),
    toggle: useMutation({ mutationFn: ({ id, active }: { id: string; active: boolean }) => service.setActive(id, active), onSuccess }),
  };
}
