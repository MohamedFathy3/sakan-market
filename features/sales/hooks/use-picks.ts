"use client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { salesService } from "@/features/sales/services/sales.service";

export function usePicks() {
  const { user } = useAuth();
  // العلامة بتتغير على طول، ولو الحفظ فشل بترجع زي ما كانت
  const [local, setLocal] = useState<string[] | null>(null);
  const picks = local ?? user?.picks ?? [];
  const mutation = useMutation({
    mutationFn: ({ id, picked }: { id: string; picked: boolean }) => salesService.pick(id, picked),
    onSuccess: setLocal,
    onError: () => setLocal(null),
  });
  const toggle = (id: string, picked: boolean) => {
    setLocal([...picks.filter((item) => item !== id), ...(picked ? [id] : [])]);
    mutation.mutate({ id, picked });
  };
  return { picks, toggle };
}
