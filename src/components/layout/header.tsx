"use client";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/contexts/auth-context";

const cta = "rounded-full bg-accent px-5 py-2.5 text-sm font-extrabold text-navy transition hover:bg-accent/90";

export function Header() {
  const { user, isLoading } = useAuth();
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy/95 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-4 py-4">
        <Logo />
        <nav className="flex items-center gap-4 text-sm font-semibold sm:gap-7">
          <Link href="/listings?purpose=rent" className="hidden transition hover:text-accent sm:inline">إيجار</Link>
          <Link href="/listings?purpose=sale" className="hidden transition hover:text-accent sm:inline">بيع</Link>
          <Link href="/about" className="hidden transition hover:text-accent sm:inline">من نحن</Link>
          {!isLoading && (user ? <Link href="/dashboard" className={cta}>لوحة التحكم</Link> : <><Link href="/login" className="transition hover:text-accent">دخول</Link><Link href="/register" className={cta}>أضف وحدتك</Link></>)}
        </nav>
      </div>
    </header>
  );
}
