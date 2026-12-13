import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-content-center gap-3 text-center">
      <h1 className="text-2xl font-bold">الصفحة مش موجودة</h1>
      <Link href="/" className="font-semibold text-primary">ارجع للرئيسية</Link>
    </main>
  );
}
