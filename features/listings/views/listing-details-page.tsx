import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { WhatsappIcon } from "@/components/whatsapp-float";
import { siteConfig } from "@/config/site";
import { BannerStrip } from "@/features/banners/components/banner-strip";
import { SidePromos } from "@/features/banners/components/side-promo";
import { Booking } from "@/features/bookings/components/booking";
import { BookingBar, BookingCard } from "@/features/bookings/components/booking-card";
import { PartnerPrice } from "@/features/bookings/components/partner-price";
import { StayCalendar } from "@/features/bookings/components/stay-calendar";
import { StayProvider } from "@/features/bookings/components/stay-provider";
import { stayQuerySchema } from "@/features/bookings/schemas/booking.schema";
import { availabilityCalendar } from "@/features/bookings/server/availability-calendar";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { ListingGallery } from "@/features/listings/components/listing-gallery";
import { Icon, PropertyGrid } from "@/features/listings/components/property-card";
import { AboutText, AmenityList } from "@/features/listings/components/unit-about";
import { PhoneButton, ShareButton } from "@/features/listings/components/unit-actions";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";
import { ListingDetailsPresenter } from "@/features/listings/domain/listing-details-presenter";
import { publicListingService } from "@/features/listings/server";
import { TYPE_LABELS } from "@/features/listings/types/listing.types";
import { RefTracker } from "@/features/sales/components/ref-tracker";
import { formatPrice, timeAgo, whatsappUrl } from "@/lib/utils";

const HIGHLIGHT_ICONS = {
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2",
  shield: "M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Zm-3 9 2 2 4-4",
  card: "M3 6h18v12H3zM3 10h18M7 15h4",
  moon: "M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10Z",
  home: "M3.500 10.500 12 3.500l8.500 7M5.500 9.500V20h13V9.500",
} as const;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function ListingDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const listing = await publicListingService.get(id);
  if (!listing) notFound();
  const query = stayQuerySchema.parse(Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? undefined : v])));
  // لينك المسوق محفوظ في cookie لمدة 30 يوم
  const ref = query.ref ?? (await cookies()).get("ref")?.value;
  const stay = { checkIn: query.checkIn, checkOut: query.checkOut, guests: query.guests };

  // كود المسوق بيتحط في رسالة الواتساب
  const whatsapp = whatsappUrl(listing, siteConfig.url, ref);
  const all = await publicListingService.list();
  const view = new ListingDetailsPresenter(listing);
  const { sameOwner, similar } = view.related(all);
  const { isRent: rent, images, amenities, services, highlights } = view;
  const details = view.details();
  const host = listing.ownerName ?? siteConfig.name;
  const { terms, stay: policy } = listing;

  const contact = (
    <>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="unit-outline"><WhatsappIcon size={18} /> كلّم المعلن واتساب</a>
      <PhoneButton phone={listing.contactPhone} />
    </>
  );

  return (
    <SiteShell whatsapp={whatsapp}>
      <RefTracker refId={query.ref} listingId={listing.id} />
      <StayProvider key={listing.id} listing={listing} booked={rent ? availabilityCalendar.confirmedRanges(listing.id) : []} initial={stay}>
        <div className={`details-page unit-page ${rent ? "has-bar" : ""}`}>
          <header className="wrap unit-top">
            <nav aria-label="مسار الصفحة">
              {view.crumbs.map((crumb) => <Link key={crumb.href} href={crumb.href}>{crumb.label}</Link>)}
              <span>كود {listing.id.slice(0, 8).toUpperCase()}</span>
            </nav>
            <div className="unit-title">
              <h1>{listing.title}</h1>
              <div className="details-actions">
                <ShareButton title={listing.title} />
                <FavoriteButton listingId={listing.id} title={listing.title} variant="inline" />
              </div>
            </div>
            <p>
              {listing.elite && <b className="details-badge is-elite">Elite</b>}
              {(listing.badge || listing.featured) && <b className="details-badge">{listing.badge || "مميز"}</b>}
              <span><Icon name="pin" /> {view.place}</span>
              <time dateTime={listing.createdAt}>{timeAgo(listing.createdAt)}</time>
            </p>
          </header>
          <div className="wrap"><ListingGallery images={images} title={listing.title} /></div>
          <BannerStrip placement="unit-top" />

          <div className="wrap unit-layout">
            <div className="unit-main">
              <section className="unit-section unit-host">
                <div>
                  <h2>{TYPE_LABELS[listing.type]} {rent ? "للإيجار" : "للبيع"} من {host}</h2>
                  <p>{view.summary}</p>
                </div>
                <span className="agent-avatar">{host.charAt(0)}</span>
              </section>
              {highlights.length > 0 && (
                <ul className="unit-section unit-highlights">
                  {highlights.map((item) => (
                    <li key={item.title}>
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={HIGHLIGHT_ICONS[item.icon]} /></svg>
                      <div><strong>{item.title}</strong>{item.text && <p>{item.text}</p>}</div>
                    </li>
                  ))}
                </ul>
              )}
              <section className="unit-section">
                <h2>عن الوحدة</h2>
                <AboutText text={listing.description} />
              </section>
              {amenities.length > 0 && (
                <section className="unit-section">
                  <h2>المكان فيه إيه</h2>
                  <AmenityList items={amenities} />
                </section>
              )}
              {rent && <StayCalendar />}
              {details.length > 1 && (
                <section className="unit-section">
                  <h2>التفاصيل</h2>
                  <dl className="details-table">
                    {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                  </dl>
                </section>
              )}
              {services.length > 0 && (
                <section className="unit-section">
                  <h2>الخدمات</h2>
                  <ul className="services">
                    {services.map((s) => (
                      <li key={s.name}>
                        <span>{s.name}</span>
                        <b className={s.price ? "" : "is-free"}>{s.price ? formatPrice(s.price) : "مجانية"}</b>
                      </li>
                    ))}
                  </ul>
                  <p className="muted-note">الخدمات المدفوعة بتتحاسب مع صاحب الوحدة بشكل منفصل عن إجمالي الحجز.</p>
                </section>
              )}
              {rent && (
                <section className="unit-section">
                  <h2>الأسعار</h2>
                  <table className="price-table">
                    <tbody>
                      <tr><th>سعر الليلة (أيام الأسبوع)</th><td>{formatPrice(listing.price)}</td></tr>
                      {listing.pricing?.weekend && <tr><th>الويكند (الخميس والجمعة والسبت)</th><td>{formatPrice(listing.pricing.weekend)}</td></tr>}
                      {listing.pricing?.monthly && <tr><th>الإيجار الشهري</th><td>{formatPrice(listing.pricing.monthly)} / الشهر</td></tr>}
                      {listing.pricing?.occasions.map((o) => (
                        <tr key={o.id}><th>{o.name} <small dir="ltr">{o.from} → {o.to}</small></th><td>{formatPrice(o.price)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
              {rent && terms && (terms.deposit > 0 || terms.insuranceType !== "none" || terms.methods.length > 0 || terms.cancellation) && (
                <section className="unit-section">
                  <h2>الحجز والدفع</h2>
                  <dl className="details-table">
                    {terms.deposit > 0 && <div><dt>العربون</dt><dd>{terms.depositType === "percent" ? `${terms.deposit}٪ من الإجمالي` : formatPrice(terms.deposit)}</dd></div>}
                    {terms.deposit > 0 && terms.holdHours > 0 && <div><dt>مهلة دفع العربون</dt><dd>{terms.holdHours} ساعة</dd></div>}
                    {terms.deposit > 0 && <div><dt>الباقي</dt><dd>{new BookingPolicy(listing).balanceText()}</dd></div>}
                    {new BookingPolicy(listing).insurance(listing.price) > 0 && <div><dt>تأمين مسترد</dt><dd>{formatPrice(new BookingPolicy(listing).insurance(listing.price))}</dd></div>}
                    {terms.methods.length > 0 && <div><dt>طرق الدفع</dt><dd>{terms.methods.join("، ")}</dd></div>}
                  </dl>
                  {terms.cancellation && <p className="policy-note whitespace-pre-line"><strong>شروط الإلغاء:</strong> {terms.cancellation}</p>}
                </section>
              )}
              {rent && policy && (policy.rules.length > 0 || policy.checkInTime || policy.checkOutTime) && (
                <section className="unit-section">
                  <h2>سياسات الإقامة</h2>
                  <dl className="details-table">
                    {policy.checkInTime && <div><dt>ميعاد الدخول</dt><dd dir="ltr">{policy.checkInTime}</dd></div>}
                    {policy.checkOutTime && <div><dt>ميعاد الخروج</dt><dd dir="ltr">{policy.checkOutTime}</dd></div>}
                  </dl>
                  <ul className="stay-rules">{policy.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                </section>
              )}
              {view.houseRules.length > 0 && (
                <section className="unit-section">
                  <h2>قواعد البيت</h2>
                  <ul className="stay-rules">{view.houseRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                </section>
              )}
              {view.cleaningRules.length > 0 && (
                <section className="unit-section">
                  <h2>لوائح التنظيف</h2>
                  <ul className="stay-rules">{view.cleaningRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
                </section>
              )}
            </div>

            <aside className="unit-aside">
              {rent ? (
                <BookingCard>{contact}</BookingCard>
              ) : (
                <div className="unit-card-box">
                  <strong className="unit-price"><PartnerPrice price={listing.price} /></strong>
                  {listing.downPayment && <span className="down-payment">مقدم {formatPrice(listing.downPayment)}</span>}
                  {contact}
                </div>
              )}
              <p className="unit-warning">ما تدفعش أي مقدم قبل ما تعاين الوحدة وتتأكد من الورق.</p>
              <section className="unit-map">
                <h2>هتكون فين</h2>
                <p>{view.place}</p>
                <iframe src={view.mapEmbedUrl} title={`خريطة ${listing.city}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                <p><small>المكان على الخريطة تقريبي.</small> <a href={view.mapUrl} target="_blank" rel="noopener noreferrer">افتح على الخريطة ↗</a></p>
              </section>
              <SidePromos />
            </aside>
          </div>
          {sameOwner.length > 0 && (
            <section className="wrap details-similar">
              <SectionTitle title="وحدات تانية من" accent={host} subtitle="من نفس المعلن." />
              <PropertyGrid listings={sameOwner.slice(0, 3)} />
            </section>
          )}
          {similar.length > 0 && (
            <section className="wrap details-similar">
              <SectionTitle title="وحدات" accent="مشابهة" subtitle="ممكن تعجبك برضه." />
              <PropertyGrid listings={similar} />
            </section>
          )}
        </div>
        {rent && <><BookingBar /><Booking referrer={ref} /></>}
      </StayProvider>
    </SiteShell>
  );
}
