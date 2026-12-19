// تنضيف مشروع sakan-market: بيمسح الملفات اللي مش مستخدمة وبعدين بيمسح نفسه.
//   node cleanup.mjs --dry   يعرض اللي هيتمسح من غير ما يمسح حاجة
//   node cleanup.mjs         يمسح ويمسح نفسه
//   node cleanup.mjs --all   كمان requirements.md القديم
import { existsSync, rmSync, statSync, readdirSync, rmdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const self = fileURLToPath(import.meta.url);
const root = dirname(self);
const dry = process.argv.includes("--dry");
const all = process.argv.includes("--all");

if (!existsSync(join(root, "package.json")) || !existsSync(join(root, "app"))) {
  console.error("شغّل السكربت من جذر المشروع (فيه package.json وفولدر app).");
  process.exit(1);
}

const targets = [
  // فولدر src القديم (app بقى في الجذر) وكاش البناء
  "src", ".next", "tsconfig.tsbuildinfo",
  // ملفات كود اتنقلت لفولدرات الـ features
  "components/home-page.tsx", "components/hero.tsx", "components/feature-grid.tsx", "components/testimonials.tsx",
  "components/article-card.tsx", "components/service-page.tsx", "components/month-calendar.tsx", "components/partner-price.tsx",
  "lib/stats.ts", "features/listings/components/availability.tsx", "features/listings/hooks/use-unit-code.ts", "lib/permissions.ts", "app.config.ts",
  // أصول في public مفيش حد بيستخدمها
  "public/art/apartment.svg", "public/art/chalet.svg", "public/art/hero.svg", "public/art/studio.svg", "public/art/villa.svg",
  "public/brand/logo.png", "public/brand/mark.png", "public/brand/wordmark.png",
  "public/images/bright-interior.jpg", "public/images/pool-villa.jpg", "public/manus-routes.json",
  ...(all ? ["requirements.md"] : []),
];

const size = (p) => {
  const s = statSync(p);
  if (!s.isDirectory()) return s.size;
  return readdirSync(p).reduce((n, f) => n + size(join(p, f)), 0);
};

let count = 0, bytes = 0;
for (const rel of targets) {
  const path = resolve(root, rel);
  if (!path.startsWith(root) || !existsSync(path)) continue;
  const b = size(path);
  console.log(`${dry ? "[dry] " : "حذف  "}${rel}  (${(b / 1024).toFixed(1)} KB)`);
  if (!dry) rmSync(path, { recursive: true, force: true });
  count++; bytes += b;
}

// فولدرات فاضية اتساب بعد المسح
if (!dry) for (const d of ["public/art", "public/brand", "public/images", "components"]) {
  const p = join(root, d);
  try { if (existsSync(p) && readdirSync(p).length === 0) rmdirSync(p); } catch {}
}

console.log(`\n${dry ? "هيتمسح" : "اتمسح"} ${count} عنصر، ${(bytes / 1024 / 1024).toFixed(2)} MB.`);

if (dry) {
  console.log("ده تشغيل تجريبي. شغّل node cleanup.mjs للمسح الفعلي (السكربت هيمسح نفسه بعدها).");
} else {
  rmSync(self, { force: true });
  console.log("السكربت مسح نفسه. خلصنا ✅  (شغّل npm run dev أو npm run build تتأكد).");
}
