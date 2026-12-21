import { PageBanner } from "@/components/page-banner";
import { SiteShell } from "@/components/site-shell";
import { FavoritesList } from "../components/favorites-list";

export function FavoritesPage() {
  return (
    <SiteShell>
      <div className="listing-page">
        <PageBanner title="المفضلة" crumbs={[{ label: "المفضلة" }]}>
          <p>الوحدات اللي حفظتها على الجهاز ده.</p>
        </PageBanner>
        <section className="wrap favorites-results"><FavoritesList /></section>
      </div>
    </SiteShell>
  );
}
