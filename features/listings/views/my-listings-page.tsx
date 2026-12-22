"use client";
import Link from "next/link";
import { useState } from "react";
import { DataTable, type Column } from "@/components/dashboard/data-table";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { controlClass } from "@/components/ui/input";
import { useCleaningMutations } from "@/features/cleaning/hooks/use-cleaning";
import { PointsBalance } from "@/features/points/components/points-balance";
import { ShareUnitsLink } from "@/features/sales/components/share-units-link";
import { usePointsMutations } from "@/features/points/hooks/use-points";
import { PROMOTION_COSTS } from "@/features/points/config/costs";
import { useAuth } from "@/features/auth/context/auth-context";
import { useListingMutations, useMyListings } from "@/features/listings/hooks/use-listings";
import { SELLERS } from "@/features/auth/domain/roles";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS, STATUS_LABELS, type Listing } from "@/features/listings/types/listing.types";

export function MyListingsPage() {
  const role = useAuth().user?.role;
  const admin = role === "admin";
  const owner = role === "owner" || role === "company";
  const query = useMyListings();
  const { moderate, remove } = useListingMutations();
  const { request: cleaning } = useCleaningMutations();
  const { promote } = usePointsMutations();
  const error = moderate.error ?? remove.error ?? cleaning.error ?? promote.error;
  const [search, setSearch] = useState("");
  const [phase, setPhase] = useState("");
  const [notice, setNotice] = useState("");

  const columns: Column<Listing>[] = [
    {
      header: "الوحدة",
      cell: (l) => (
        <Link href={`/dashboard/listings/${l.id}`} className="unit-cell">
          <img src={l.imageUrl} alt="" />
          <span>{l.title}{l.hidden && <small>مخفية</small>}{l.elite && <small className="elite-chip">Elite</small>}</span>
        </Link>
      ),
    },
    { header: "المكان", cell: (l) => [l.city, l.phase && `مرحلة ${l.phase}`].filter(Boolean).join(" • ") },
    { header: "النوع", cell: (l) => PURPOSE_LABELS[l.purpose] },
    { header: "السعر", cell: (l) => formatPrice(l.price) },
    { header: "الحالة", cell: (l) => <span className={`status status-${l.status}`}>{STATUS_LABELS[l.status]}</span> },
    {
      header: "إجراءات",
      cell: (l) => (
        <div className="flex flex-wrap gap-2">
          {admin && l.status !== "approved" && <Button onClick={() => moderate.mutate({ id: l.id, status: "approved" })}>وافق</Button>}
          {admin && l.status !== "rejected" && <Button variant="outline" onClick={() => moderate.mutate({ id: l.id, status: "rejected" })}>ارفض</Button>}
          {admin && l.status === "approved" && (
            <Button variant="outline" onClick={() => moderate.mutate({ id: l.id, featured: !l.featured })}>
              {l.featured ? "إلغاء التمييز" : "ميّز"}
            </Button>
          )}
          {admin && l.status === "approved" && (
            <Button variant="outline" onClick={() => moderate.mutate({ id: l.id, elite: !l.elite })}>
              {l.elite ? "إلغاء Elite" : "Elite"}
            </Button>
          )}
          {admin && l.purpose === "rent" && l.status === "approved" && (
            <Button variant="outline" disabled={cleaning.isPending} onClick={() => cleaning.mutate({ id: l.id, requested: true }, { onSuccess: () => setNotice(`اتبعت أمر إعادة التنظيف لـ «${l.title}»`) })}>
              إعادة التنظيف
            </Button>
          )}
          {owner && l.status === "approved" && !l.featured && (
            <Button variant="outline" disabled={promote.isPending} onClick={() => window.confirm(`تميّز «${l.title}» بـ ${PROMOTION_COSTS.featured} نقطة؟`) && promote.mutate({ id: l.id, kind: "featured" }, { onSuccess: () => setNotice(`اتميزت «${l.title}»`) })}>ميّز • {PROMOTION_COSTS.featured} نقطة</Button>
          )}
          {owner && l.status === "approved" && !l.elite && (
            <Button variant="outline" disabled={promote.isPending} onClick={() => window.confirm(`تخليها Elite بـ ${PROMOTION_COSTS.elite} نقطة؟`) && promote.mutate({ id: l.id, kind: "elite" }, { onSuccess: () => setNotice(`«${l.title}» بقت Elite`) })}>Elite • {PROMOTION_COSTS.elite} نقطة</Button>
          )}
          <Link href={`/dashboard/listings/${l.id}`} className={buttonVariants({ variant: "outline" })}>إدارة</Link>
          <Button variant="destructive" onClick={() => window.confirm(`تحذف «${l.title}»؟`) && remove.mutate(l.id)}>حذف</Button>
        </div>
      ),
    },
  ];

  return (
    <RoleOnly roles={SELLERS}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">الوحدات</h1>
        <Link href="/dashboard/listings/new" className={buttonVariants()}>+ إضافة وحدة</Link>
      </div>
      <ShareUnitsLink />
      <PointsBalance />
      {error && <p role="alert" className="text-destructive">{error.message}</p>}
      {notice && !error && <p role="status" className="font-bold text-primary">{notice}</p>}
      <QueryState query={query}>
        {(all) => {
          const phases = [...new Set(all.flatMap((l) => (l.phase ? [l.phase] : [])))];
          const needle = search.trim();
          const rows = all.filter((l) => (!phase || l.phase === phase) && (!needle || [l.title, l.governorate, l.city, l.zone, l.village, l.phase].join(" ").includes(needle)));
          return (
            <>
              <div className="flex flex-wrap gap-2">
                <Input className="max-w-64" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر باسم الوحدة أو المكان" aria-label="بحث" />
                <select className={`${controlClass} max-w-48`} value={phase} onChange={(e) => setPhase(e.target.value)} aria-label="المرحلة">
                  <option value="">كل المراحل</option>
                  {phases.map((name) => <option key={name}>{name}</option>)}
                </select>
              </div>
              <DataTable columns={columns} rows={rows} />
            </>
          );
        }}
      </QueryState>
    </RoleOnly>
  );
}
