"use client";
import { QueryState } from "@/components/dashboard/query-state";
import { Can } from "@/components/guards/can";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { useMyListings } from "@/hooks/use-listings";
import { STATUS_LABELS, type ListingStatus } from "@/types/listing";

function ListingStats() {
  return (
    <QueryState query={useMyListings()}>
      {(listings) => (
        <div className="grid gap-4 sm:grid-cols-3">
          {(Object.keys(STATUS_LABELS) as ListingStatus[]).map((status) => (
            <Card key={status}>
              <p className="text-sm text-muted">{STATUS_LABELS[status]}</p>
              <p className="text-3xl font-bold">{listings.filter((l) => l.status === status).length}</p>
            </Card>
          ))}
        </div>
      )}
    </QueryState>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <>
      <h1 className="text-2xl font-bold">أهلاً {user?.name}</h1>
      <Can permission="listings.create"><ListingStats /></Can>
      <Can permission="links.view"><Card>من «لينكات التسويق» انسخ لينك أي وحدة وابعته لعملائك.</Card></Can>
    </>
  );
}
