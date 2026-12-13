"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import type { Permission } from "@/lib/permissions";
import { ROLE_LABELS } from "@/types/auth";

const links: { href: string; label: string; permission?: Permission }[] = [
  { href: "/dashboard", label: "الرئيسية" },
  { href: "/dashboard/listings", label: "الإعلانات", permission: "listings.create" },
  { href: "/dashboard/users", label: "المستخدمين", permission: "users.view" },
  { href: "/dashboard/links", label: "لينكات التسويق", permission: "links.view" },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, logout, can } = useAuth();
  const router = useRouter();

  // الكوكي موجودة بس الجلسة انتهت
  useEffect(() => {
    if (!isLoading && !user) {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => router.replace("/login"));
    }
  }, [isLoading, user, router]);

  if (!user) return <p className="p-8 text-muted">بيحمل...</p>;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="grid content-start justify-items-start gap-5 bg-navy p-4 text-white">
        <Logo />
        <p className="text-sm text-white/70">{user.name} • {ROLE_LABELS[user.role]}</p>
        <nav className="flex flex-wrap gap-3 text-sm font-semibold md:grid">
          {links.filter((l) => !l.permission || can(l.permission)).map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-accent">{l.label}</Link>
          ))}
        </nav>
        <Button variant="outline" className="border-white/30 bg-transparent" onClick={logout}>خروج</Button>
      </aside>
      <main className="grid content-start gap-6 p-4 md:p-8">{children}</main>
    </div>
  );
}
