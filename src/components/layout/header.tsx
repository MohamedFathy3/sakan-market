"use client";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export function Header() {
  const { user, isLoading } = useAuth();
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4">
        <Logo />
        <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link href="/listings?purpose=rent">إيجار</Link>
          <Link href="/listings?purpose=sale">بيع</Link>
          <Link href="/about">من نحن</Link>
          {!isLoading && (user ? (
            <Link href="/dashboard" className={buttonVariants()}>لوحة التحكم</Link>
          ) : (
            <>
              <Link href="/login">دخول</Link>
              <Link href="/register" className={buttonVariants()}>أعلن معنا</Link>
            </>
          ))}
        </nav>
      </div>
    </header>
  );
}
