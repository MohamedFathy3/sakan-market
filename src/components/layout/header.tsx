"use client";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/contexts/auth-context";

const cta = "rounded-full bg-accent px-5 py-2 font-bold text-navy transition-opacity hover:opacity-90";

export function Header() {
  const { user, isLoading } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-navy/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Logo />
        <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
          <Link href="/listings?purpose=rent" className="hover:text-accent">إيجار</Link>
          <Link href="/listings?purpose=sale" className="hover:text-accent">بيع</Link>
          <Link href="/about" className="hover:text-accent">من نحن</Link>
          {!isLoading && (user ? (
            <Link href="/dashboard" className={cta}>لوحة التحكم</Link>
          ) : (
            <>
              <Link href="/login" className="hover:text-accent">دخول</Link>
              <Link href="/register" className={cta}>أضف وحدتك</Link>
            </>
          ))}
        </nav>
      </div>
    </header>
  );
}
