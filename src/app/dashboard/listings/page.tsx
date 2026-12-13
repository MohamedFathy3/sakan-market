"use client";
import Link from "next/link";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { Can } from "@/components/guards/can";
import { Button, buttonVariants } from "@/components/ui/button";
import { useListingMutations, useMyListings } from "@/hooks/use-listings";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS, STATUS_LABELS, type Listing } from "@/types/listing";

export default function MyListingsPage() {
  const query = useMyListings();
  const { moderate, remove } = useListingMutations();
  const error = moderate.error ?? remove.error;

  const columns: Column<Listing>[] = [
    { header: "العنوان", cell: (l) => l.title },
    { header: "النوع", cell: (l) => PURPOSE_LABELS[l.purpose] },
    { header: "السعر", cell: (l) => formatPrice(l.price) },
    { header: "الحالة", cell: (l) => STATUS_LABELS[l.status] },
    {
      header: "إجراءات",
      cell: (l) => (
        <div className="flex flex-wrap gap-2">
          <Can permission="listings.moderate">
            {l.status !== "approved" && <Button onClick={() => moderate.mutate({ id: l.id, status: "approved" })}>وافق</Button>}
            {l.status !== "rejected" && <Button variant="outline" onClick={() => moderate.mutate({ id: l.id, status: "rejected" })}>ارفض</Button>}
          </Can>
          <Can permission="listings.moderate">
            {l.status === "approved" && (
              <Button variant="outline" onClick={() => moderate.mutate({ id: l.id, featured: !l.featured })}>
                {l.featured ? "إلغاء التمييز" : "ميّز"}
              </Button>
            )}
          </Can>
          <Link href={`/dashboard/listings/${l.id}`} className={buttonVariants({ variant: "outline" })}>تعديل</Link>
          <Button variant="destructive" onClick={() => window.confirm(`تحذف «${l.title}»؟`) && remove.mutate(l.id)}>حذف</Button>
        </div>
      ),
    },
  ];

  return (
    <Can permission="listings.create" fallback={<p>الصفحة دي مش متاحة لحسابك.</p>}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">الإعلانات</h1>
        <Link href="/dashboard/listings/new" className={buttonVariants()}>إعلان جديد</Link>
      </div>
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      <QueryState query={query}>{(rows) => <DataTable columns={columns} rows={rows} />}</QueryState>
    </Can>
  );
}
