# Sakan Market — Architecture & Design

## Design movement

Reference-led editorial real-estate landing page: the FindHouses HTML reference translated into a clean Arabic-first frontend with the same pink hero, angled silhouette, compact property cards, city mosaic, and dark footer.

## Core principles

1. Match the reference hierarchy before adding custom decoration.
2. Keep interaction lightweight and obvious: search, browse, and open a listing.
3. Separate domain logic from UI so mock data can become an API later.
4. Keep generous whitespace, thin borders, and restrained shadows.

## Color philosophy

The signature pink communicates energy and discovery, while ink navy grounds the page with trust. Cool gray section backgrounds make property imagery and the pink actions feel intentional rather than loud.

## Layout paradigm

A long editorial scroll made of full-bleed bands and narrow reading-width sections. The hero is a diagonal visual anchor; the middle uses a centered six-card listing grid and asymmetrical popular-place mosaic; the footer closes with a dense information band.

## Signature elements

- Pink angled hero with white nav and circular play control.
- Short pink rules above section headings.
- Compact white listing cards on a pale gray featured-properties band.

## Interaction and animation

Cards lift by 3–4px on hover, image thumbnails zoom subtly, and arrows move a few pixels. No essential information depends on animation. Search updates in place and uses mock repository data.

## Typography

Arabic UI uses Cairo for clarity and strong numerals; English reference labels use the same family with uppercase letter spacing. Headings are heavy and compact; metadata is small and muted.

## Brand essence

A friendly property discovery guide for people who want to find a good place quickly. Personality: clear, warm, dependable.

## Brand voice

Use direct, reassuring copy such as “اختار المكان اللي بتحبه” and “وحدتك الجديدة أقرب مما تتخيل”. Avoid inflated claims and keep calls to action concrete.

## Architecture (feature-based)

مفيش `src`: فولدر `app` هو اللي بيحدد الـ routes، وفولدر `features/<name>` فيه كل ميزة بالكامل. الكود المشترك بس برة.

```
features/<name>/
  schemas/        Zod: مصدر الحقيقة للـ validation والـ types
  types/          الأنواع مشتقة من الـ schemas بـ z.infer
  domain/         منطق الشغل من غير React ولا Next ولا axios (listings: PricingCalculator, BookingPolicy, ListingFilter ...)
  repositories/   interfaces + تنفيذات (listings)
  services/       كلاسات للواجهة بتكلم الـ API (extends BaseService أو class بسيط)
  server/         كلاسات السيرفر + composition root في index.ts (server-only)
  hooks/          React Query
  components/     مكونات الواجهة الخاصة بالميزة
```

| Feature | كلاسات السيرفر |
|---|---|
| listings | `PublicListingService`, `ListingCommandService`, `ListingAccess`, `StoreAvailabilityChecker` |
| bookings | `BookingService`, `BookingAccess`, `AvailabilityCalendar` |
| auth | `AuthService`, `SessionManager`, `PasswordHasher`, `UserPresenter`, `PartnerDiscount`, `UserRepository` |
| promos | `PromoService` (ملكية، تفرد الكود، صلاحية الاستخدام) |
| banners | `BannerPolicy` + `CrudController`, `BannerFactory` |
| activities | `ActivityService`, `ActivityFilter` |
| cities / areas | `CityPolicy` / `AreaPolicy` + `CrudController` |
| cleaning | `CleaningService` |
| sales | `SalesService` (الزيارات والاختيارات) |
| uploads | `UploadService`, `ImageSniffer` |

## Request flow

`app/api/**/route.ts` (رفيع) → `parseBody(zodSchema)` → service/controller من الـ composition root → repository. الأخطاء بتترمي كـ `HttpError` والـ `handle()` بتحولها لرد JSON موحد.

## SOLID في الكود

- **S**: كل كلاس ليه شغلة واحدة: `PasswordHasher` للتشفير، `SessionManager` للجلسة، `PromoService` للأكواد، `PricingCalculator` للأسعار.
- **O**: كنترولر `CrudController` ثابت، وكل نوع جديد = `CrudPolicy` جديدة (مدن، مناطق، إعلانات). فلتر جديد = Specification جديدة.
- **L**: أي `ListingReader` أو `Repository` (in-memory أو remote) يشتغل مكان التاني.
- **I**: `ListingReader` للقراءة و`ListingWriter` للكتابة، و`UserRepository` صغير ومحدد.
- **D**: الخدمات بتاخد اعتماداتها في الـ constructor كـ interfaces، و`features/*/server/index.ts` هو المكان الوحيد اللي بيوصلها بالـ `store`.

## Data source seam

`features/listings/server/index.ts` بيختار `RemoteListingRepository` لو `API_URL` متحدد، وغير كده `InMemoryListingRepository` على الـ store. الأنشطة بنفس الفكرة. لما تيجي قاعدة بيانات حقيقية بنكتب repositories جديدة من غير ما نلمس الـ services.

## Shared

`lib` (date, text, pricing, api-client, server/store, server/errors, server/crud)، `components` (ui, forms, dashboard العامة)، `services/base.service.ts`، `config`، `schemas/common.ts`.

## Thin app routes

`app/**/page.tsx` فيها `export default XPage` + `metadata` فقط. جسم الصفحة في `features/<f>/views/*-page.tsx`، وحقول الفورم والثوابت في `features/<f>/config`، والحسابات في `features/<f>/domain` (كلاسات زي `BookingStats` و`OverviewStats` و`ListingDetailsPresenter`)، والـ hooks في `features/<f>/hooks`. الـ shell بتاع الداشبورد في `features/dashboard`.
