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
أربع حسابات (أدمن، شركة، مالك، مسوق) موجودين في `src/mocks/seed.ts` ومعاهم كلمة المرور التجريبية.

## الاستركشر
| الفولدر | المحتوى |
|---|---|
| `src/app` | الصفحات + الـ Mock API في `app/api` |
| `src/components` | ui و forms و listings و dashboard |
| `src/services` | `BaseService` وكل service بيورثه |
| `src/hooks` | React Query hooks |
| `src/contexts` | المستخدم والصلاحيات |
| `src/lib/api-client.ts` | الملف الوحيد اللي بيكلم الـ API |
| `src/lib/permissions.ts` | صلاحيات الأدوار |
| `src/types` و `src/schemas` | الأنواع والـ validation |

## لما الباك يجهز
حط `NEXT_PUBLIC_API_URL` و `API_URL` في `.env.local`. الباك لازم يرجع `{ success, data, message, errors }` بنفس الـ endpoints، ويستخدم httpOnly cookie اسمها `session`
على نفس الدومين (لأن `proxy.ts` بيقراها)، ويفعّل CORS مع credentials لو الدومين مختلف.

## مهم قبل الإطلاق
الـ Mock API للتجربة فقط: الداتا في الذاكرة وبتتمسح مع إعادة التشغيل، وحسابات التجربة معروفة. متنشرهوش كأنه باك حقيقي.

## shadcn
مكونات `components/ui` مكتوبة بنفس أسلوبه، و `components.json` جاهز. لو `npx shadcn add button` سأل تستبدل ملف موجود، راجع الأول.
