import Link from "next/link";
export default function NotFound() { return <main className="not-found"><h1>الوحدة مش موجودة</h1><p>جرّب ترجع لقائمة العقارات وتشوف اختيارات تانية.</p><Link href="/listings" className="solid-button">كل الوحدات</Link></main>; }
