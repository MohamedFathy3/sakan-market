"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { DataTable } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Can } from "@/components/guards/can";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/contexts/auth-context";
import { queryKeys } from "@/lib/query-keys";
import { listingService } from "@/services/listing.service";

export default function LinksPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState("");
  const query = useQuery({ queryKey: queryKeys.listings, queryFn: () => listingService.getAll() });

  const copy = async (id: string) => {
    await navigator.clipboard.writeText(`${siteConfig.url}/listings/${id}?ref=${user?.id}`);
    setCopied(id);
  };

  return (
    <Can permission="links.view" fallback={<p>الصفحة دي مش متاحة لحسابك.</p>}>
      <h1 className="text-2xl font-bold">لينكات التسويق</h1>
      <QueryState query={query}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={[
              { header: "الوحدة", cell: (l) => l.title },
              { header: "المكان", cell: (l) => l.city },
              { header: "اللينك", cell: (l) => <Button variant="outline" onClick={() => copy(l.id)}>{copied === l.id ? "اتنسخ" : "انسخ لينكي"}</Button> },
            ]}
          />
        )}
      </QueryState>
    </Can>
  );
}
