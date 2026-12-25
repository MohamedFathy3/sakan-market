"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QueryState } from "@/components/dashboard/query-state";
import { siteConfig } from "@/config/site";
import { activityService } from "@/features/activities/services/activity.service";
import { categoryArt, UNIT_LABELS } from "@/features/activities/types/activity.types";
import { queryKeys } from "@/lib/query-keys";
import { matchesSearch } from "@/lib/text";
import { formatPrice } from "@/lib/utils";

// الأنشطة المنشورة: السيلز يشوفها وينسخ لينكها أو يبعتها واتساب. وبتظهر كمان في بروفايله
export function ActivitiesShare({ refId }: { refId?: string }) {
  const query = useQuery({ queryKey: [...queryKeys.activities, "public"], queryFn: () => activityService.getAll() });
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState("");
  const link = (id: string) => `${siteConfig.url}/activities/${id}${refId ? `?ref=${refId}` : ""}`;
  const copy = async (id: string) => { await navigator.clipboard.writeText(link(id)); setCopied(id); };

  return (
    <QueryState query={query}>
      {(all) => {
        const rows = all.filter((a) => !search.trim() || matchesSearch(search, [a.title, a.categoryName, a.location, a.city]));
        return (
          <div className="share-acts">
            <div className="share-acts-bar">
              <p>{all.length} نشاط منشور • بيظهروا كمان في بروفايلك تحت الوحدات</p>
              <input type="search" className="sheet-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بالاسم أو النوع أو المكان" aria-label="بحث في الأنشطة" />
            </div>
            {rows.length === 0 ? <p className="empty-state">{all.length ? "مفيش أنشطة بالبحث ده." : "مفيش أنشطة منشورة لسه."}</p> : (
              <div className="share-acts-grid">
                {rows.map((a) => (
                  <article key={a.id} className="share-act">
                    <a href={`/activities/${a.id}`} target="_blank" rel="noopener noreferrer" className="share-act-photo">
                      <img src={a.imageUrl || categoryArt(a.category)} alt="" loading="lazy" />
                      <span>{a.categoryName}</span>
                    </a>
                    <div className="share-act-body">
                      <h3>{a.title}</h3>
                      <p className="share-act-meta">{a.location}{a.city && a.city !== a.location ? `، ${a.city}` : ""} • {a.durationMinutes} دقيقة</p>
                      <p className="share-act-price"><b>{formatPrice(a.price)}</b> {UNIT_LABELS[a.priceUnit]}</p>
                      <div className="share-act-actions">
                        <button type="button" className="sheet-btn" onClick={() => copy(a.id)}>{copied === a.id ? "اتنسخ ✓" : "انسخ اللينك"}</button>
                        <a className="sheet-btn is-ghost" href={`https://wa.me/?text=${encodeURIComponent(`${a.title}\n${link(a.id)}`)}`} target="_blank" rel="noopener noreferrer">واتساب</a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        );
      }}
    </QueryState>
  );
}
