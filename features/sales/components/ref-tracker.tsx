"use client";

import { useEffect } from "react";
import { salesService } from "@/features/sales/services/sales.service";

// بيحفظ كود المسوق 30 يوم ويسجل الزيارة
export function RefTracker({ refId, listingId }: { refId?: string; listingId?: string }) {
  useEffect(() => {
    if (!refId || !/^[\w-]{1,60}$/.test(refId)) return;
    document.cookie = `ref=${refId}; max-age=${60 * 60 * 24 * 30}; path=/; samesite=lax`;
    let visitor: string = crypto.randomUUID?.() ?? String(Math.random()).slice(2);
    try {
      visitor = localStorage.getItem("visitor") ?? visitor;
      localStorage.setItem("visitor", visitor);
    } catch {}
    salesService.track({ ref: refId, listingId, visitor }).catch(() => {});
  }, [refId, listingId]);
  return null;
}
