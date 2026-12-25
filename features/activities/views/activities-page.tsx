import Form from "next/form";
import Link from "next/link";
import { ActivityList } from "@/features/activities/components/activity-card";
import { PageBanner } from "@/components/page-banner";
import { SiteShell } from "@/components/site-shell";
import { activityService } from "@/features/activities/server";
import { coversPlace } from "@/features/activities/domain/activity-filter";
import { activityFiltersSchema, PRICE_UNITS } from "@/features/activities/schemas/activity.schema";
import {
  DURATION_LABELS, SORT_LABELS, UNIT_FILTER_LABELS,
  type ActivityCategory, type DurationBucket,
} from "@/features/activities/types/activity.types";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const many = (value: string | string[] | undefined) => (Array.isArray(value) ? value : value ? [value] : []);

export async function ActivitiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = activityFiltersSchema.parse(params);
  const { category } = filters;
  const all = await activityService.listPublic();
  const list = await activityService.listPublic(filters);
  // أنواع الأنشطة اللي عليها أنشطة منشورة (+ المختار حالياً)
  const types = activityService.activeTypes().filter((t) => t.id === category || all.some((a) => a.category === t.id));
  // فلاتر المكان بالترتيب، وكل مستوى بيعرض بس اللي جوه المختار في اللي فوقه
  const LEVELS = [["governorate", "المحافظة"], ["city", "المدينة"], ["zone", "المنطقة"], ["village", "القرية"], ["phase", "المرحلة"]] as const;
  const placeFilters = LEVELS.map(([level, label], index) => {
    const above = all.filter((a) => LEVELS.slice(0, index).every(([up]) => !filters[up]?.length || coversPlace(a, up, filters[up]!, activityService.placePath)));
    const counts = new Map<string, number>();
    above.forEach((a) => { const v = a[level]; if (v) counts.set(v, (counts.get(v) ?? 0) + 1); });
    filters[level]?.forEach((v) => { if (!counts.has(v)) counts.set(v, 0); });
    return { level, label, options: [...counts.entries()].sort((x, y) => y[1] - x[1]) };
  }).filter((f) => f.options.length > 0);
  const active = Object.entries(filters).some(([key, value]) => key !== "sort" && (Array.isArray(value) ? value.length : value));

  const chip = (value?: ActivityCategory) => {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([key, v]) => key !== "category" && many(v).forEach((item) => next.append(key, item)));
    if (value) next.set("category", value);
    return `/activities${next.size ? `?${next}` : ""}`;
  };

  return (
    <SiteShell>
      <div className="listing-page">
        <PageBanner title="الأنشطة والرياضات المائية" crumbs={[{ label: "الأنشطة" }]}>
          <p>{all.length} مشغّل. كلمهم مباشرة بالاتصال أو الواتساب.</p>
        </PageBanner>
        <section className="wrap activity-page">
          <nav className="activity-chips" aria-label="نوع النشاط">
            <Link href={chip()} aria-current={!category ? "page" : undefined}>كل الأنشطة</Link>
            {types.map((t) => <Link key={t.id} href={chip(t.id)} aria-current={category === t.id ? "page" : undefined}>{t.name}</Link>)}
          </nav>

          <div className="activity-layout">
            <Form action="/activities" className="filters" key={JSON.stringify(filters)}>
              {category && <input type="hidden" name="category" value={category} />}
              <div className="filters-head"><h2>الفلاتر</h2>{active && <Link href={chip(category)}>مسح الكل</Link>}</div>

              <fieldset><legend>الترتيب</legend>
                <select name="sort" defaultValue={filters.sort} aria-label="الترتيب">
                  {Object.entries(SORT_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </fieldset>
              {placeFilters.map((f) => (
                <fieldset key={f.level}><legend>{f.label}</legend>
                  {f.options.map(([value, n]) => (
                    <label key={value}><input type="checkbox" name={f.level} value={value} defaultChecked={filters[f.level]?.includes(value)} />{value}<span className="filters-n">{n}</span></label>
                  ))}
                </fieldset>
              ))}
              {filters.location?.map((place) => <input key={place} type="hidden" name="location" value={place} />)}
              <fieldset><legend>السعر (جنيه)</legend>
                <div className="filters-range">
                  <input type="number" min="0" name="minPrice" placeholder="من" defaultValue={filters.minPrice} aria-label="أقل سعر" />
                  <input type="number" min="0" name="maxPrice" placeholder="إلى" defaultValue={filters.maxPrice} aria-label="أقصى سعر" />
                </div>
              </fieldset>
              <fieldset><legend>طريقة التسعير</legend>
                {PRICE_UNITS.map((unit) => <label key={unit}><input type="checkbox" name="unit" value={unit} defaultChecked={filters.unit?.includes(unit)} />{UNIT_FILTER_LABELS[unit]}</label>)}
              </fieldset>
              <fieldset><legend>المدة</legend>
                {(Object.keys(DURATION_LABELS) as DurationBucket[]).map((d) => <label key={d}><input type="checkbox" name="duration" value={d} defaultChecked={filters.duration?.includes(d)} />{DURATION_LABELS[d]}</label>)}
              </fieldset>
              <fieldset><legend>مميزات المشغّل</legend>
                <label><input type="checkbox" name="verified" value="1" defaultChecked={filters.verified} />مشغّل موثّق</label>
                <label><input type="checkbox" name="captain" value="1" defaultChecked={filters.captain} />كابتن أو مدرب معاك</label>
                <label><input type="checkbox" name="lifeJackets" value="1" defaultChecked={filters.lifeJackets} />سترات نجاة متوفرة</label>
              </fieldset>
              <button type="submit">تطبيق الفلاتر</button>
            </Form>

            <div>
              <p className="result-count">{list.length} نشاط • {SORT_LABELS[filters.sort ?? "featured"]}</p>
              <ActivityList list={list} />
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
