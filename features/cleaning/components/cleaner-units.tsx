"use client";
import { useCleaning, useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import type { User } from "@/features/auth/types/auth.types";

// الأدمن بيربط المنظف بوحداته من هنا: علّم على الوحدة وهتتحفظ على طول
export function CleanerUnits({ cleaner }: { cleaner: User }) {
  const { data = [] } = useCleaning();
  const { assign } = useCleaningMutations();
  const mine = data.filter((i) => i.cleanerId === cleaner.id).length;
  return (
    <details className="cleaner-units">
      <summary>{mine ? `${mine} وحدات` : "حدد الوحدات"}</summary>
      <ul>
        {data.map((i) => (
          <li key={i.id}>
            <label>
              <input type="checkbox" checked={i.cleanerId === cleaner.id} disabled={assign.isPending}
                onChange={(e) => assign.mutate({ id: i.listingId, cleanerId: e.target.checked ? cleaner.id : null })} />
              {i.title}{i.cleanerId && i.cleanerId !== cleaner.id && <small> (عند {i.cleanerName})</small>}
            </label>
          </li>
        ))}
      </ul>
    </details>
  );
}
