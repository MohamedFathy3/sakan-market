"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/features/auth/context/auth-context";
import { hasRole } from "@/features/auth/domain/roles";
import { ROLE_LABELS } from "@/features/auth/types/auth.types";
import { dashboardLinks } from "@/features/dashboard/config/nav";

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // الشركة ليها شاشة الموظفين بس
  // والمنظف ليه شاشة التنظيف بس
  const onlyPage = user?.role === "company" ? "/dashboard/users" : user?.role === "cleaner" ? "/dashboard/cleaning" : undefined;
  useEffect(() => {
    if (onlyPage && !pathname.startsWith(onlyPage)) router.replace(onlyPage);
  }, [onlyPage, pathname, router]);

  // الكوكي موجودة بس الجلسة انتهت
  useEffect(() => {
    if (!isLoading && !user) {
      fetch("/api/auth/logout", { method: "POST" }).finally(() => router.replace("/login"));
    }
  }, [isLoading, user, router]);

  if (!user) return <p className="p-8 text-muted">بيحمل...</p>;

  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="dash">
      <aside className="dash-side">
        <Logo />
        <div className="dash-user">
          <span className="agent-avatar">{user.name.charAt(0)}</span>
          <p>{user.name}<small>{ROLE_LABELS[user.role]}</small></p>
        </div>
        <nav>
          {dashboardLinks.filter((l) => !l.roles || hasRole(user.role, l.roles)).map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "is-active" : ""} aria-current={isActive(l.href) ? "page" : undefined}>
              <span className="dash-ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={l.icon} /></svg></span>
              <span className="dash-label">{l.href === "/dashboard/users" && user.role === "company" ? "الموظفين" : l.label}</span>
            </Link>
          ))}
        </nav>
        <div className="dash-actions">
          <Link href="/" className="dash-site">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3v-9Z" /></svg>
            عرض الموقع
          </Link>
          <button type="button" className="dash-logout" onClick={logout}>
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M14 7l5 5-5 5m5-5H9m3 8H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6" /></svg>
            خروج
          </button>
        </div>
      </aside>
      <main className="dash-main">{children}</main>
    </div>
  );
}
