"use client";

import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PropertyCard } from "@/components/property-card";
import { SearchPanel } from "@/components/search-panel";
import { mockListings } from "@/data/mock-listings";
import type { ListingFilters } from "@/domain/listing";

export default function ListingsPage() {
  const [filters, setFilters] = useState<ListingFilters>({ purpose: "all", city: "all", type: "all" });
  const filtered = useMemo(() => { const q = filters.q?.toLowerCase(); return mockListings.filter((listing) => (!q || `${listing.title} ${listing.city} ${listing.address}`.toLowerCase().includes(q)) && (!filters.purpose || filters.purpose === "all" || listing.purpose === filters.purpose) && (!filters.city || filters.city === "all" || listing.city === filters.city) && (!filters.type || filters.type === "all" || listing.type === filters.type) && (!filters.maxPrice || listing.price <= filters.maxPrice)); }, [filters]);
  return <><SiteHeader /><main className="listing-page"><div className="container listing-heading"><p className="section-eyebrow">Sakan Market</p><h1>كل الوحدات</h1><p>اختار من بين وحدات مميزة للبيع والإيجار.</p></div><div className="container"><SearchPanel filters={filters} setFilters={setFilters} onSearch={() => undefined} /></div><section className="container listing-results"><p className="result-count">{filtered.length} وحدات متاحة</p><div className="property-grid">{filtered.map((listing) => <PropertyCard key={listing.id} listing={listing} />)}</div></section></main><SiteFooter /></>;
}
