# Sakan Market

موقع إعلانات عقارات للبيع والإيجار. Next.js 16 + TypeScript + Tailwind + React Query + Axios + React Hook Form + Zod.

## التشغيل
محتاج Node.js 20.9 أو أحدث.

```bash
npm install
npm run dev
```
وبعدين افتح http://localhost:3000

الإعدادات (الاسم، اللوجو، اللون، الخط، العلامة المائية، SEO) من `.env.local`. انسخ `.env.example` وعدله.

## حسابات التجربة
أربع حسابات (أدمن، شركة، مالك، مسوق) موجودين في `mocks/seed.ts` ومعاهم كلمة المرور التجريبية.

## الاستركشر
مفيش فولدر `src`. فولدر `app` هو المسؤول عن الـ routing، وكل الباقي جنبه في الجذر.

| الفولدر | المحتوى |
|---|---|
| `app` | **routing بس**: كل `page.tsx` سطور قليلة (re-export من `features/*/views` + metadata). والـ `app/api` handlers رفيعة وبتنادي service |
| `features/<name>` | كل ميزة لوحدها: `schemas` (Zod) و`types` و`domain` (كلاسات منطق نضيف) و`config` (ثوابت وحقول الفورم) و`services` (للواجهة) و`server` (للسيرفر) و`hooks` و`views` (جسم الصفحات) و`components` |
| `components` | المكونات المشتركة (ui, forms, dashboard, الهيدر والفوتر) |
| `lib` | أدوات مشتركة: `api-client.ts` (الملف الوحيد اللي بيكلم الـ API) و`server/` (store, errors, crud) |
| `services/base.service.ts` | الأب المشترك لخدمات الواجهة |
| `config`, `providers`, `mocks`, `schemas/common.ts`, `types/api.ts` | إعدادات وبيانات تجريبية ومشترك |
| `proxy.ts` | حماية `/dashboard` (Next 16) |

الـ features: `listings, bookings, auth, users, activities, cities, areas, promos, banners, cleaning, sales, uploads, home, content, dashboard, points`. شرح كامل في `architecture.md`.

## لما الباك يجهز
حط `NEXT_PUBLIC_API_URL` و `API_URL` في `.env.local`. الباك لازم يرجع `{ success, data, message, errors }` بنفس الـ endpoints، ويستخدم httpOnly cookie اسمها `session`
على نفس الدومين (لأن `proxy.ts` بيقراها)، ويفعّل CORS مع credentials لو الدومين مختلف.

## مهم قبل الإطلاق
الـ Mock API للتجربة فقط: الداتا في الذاكرة وبتتمسح مع إعادة التشغيل، وحسابات التجربة معروفة. متنشرهوش كأنه باك حقيقي.

## shadcn
مكونات `components/ui` مكتوبة بنفس أسلوبه، و `components.json` جاهز. لو `npx shadcn add button` سأل تستبدل ملف موجود، راجع الأول.

## قاعدة الـ app
لو فتحت أي ملف في `app/` مش هتلاقي type ولا logic ولا hook ولا Zod. كله في `features/<name>/`. الـ query params بتتقرا بـ Zod (`activityFiltersSchema`, `listingFiltersSchema`, `stayQuerySchema`) وملخصات الصفحات في كلاسات (`OverviewStats`, `BookingReport`, `ListingDetailsPresenter`).

## لوحة التحكم (مميزات جديدة)
- **فورم الوحدة** متقسم كروت (`section` في `GenericForm`): بيانات، الموقع (محافظة/مدينة/منطقة/قرية/مرحلة)، صور، مميزات وقواعد وخدمات ولوائح تنظيف، وصف. السعر بيتحدد من تاب الأسعار.
- **كود الوحدة** بيتولد في الفرونت بس (`features/listings/hooks/use-unit-code.ts`) ومش بيتبعت للـ API.
- **التقويم**: `features/bookings/components/units-calendar.tsx` (وحدات × أيام). اختار أيام ← سجل حجز / اقفل / سعر خاص. بيشتغل في صفحة الحجوزات وفي تاب التقويم بتاع كل وحدة.
- **التنظيف**: المنظف بيشوف اللوائح وتفاصيل الغرف، وبيرفع صور وملاحظات، وبيرد التأمين. الأدمن عنده «إعادة التنظيف» في صفحة الوحدات.
- **النقاط** (`features/points`): الأدمن بيضيف نقاط للمالك، والمالك بيميّز وحداته (`PROMOTION_COSTS` في `config/costs.ts`) وبتتخصم من رصيده.
