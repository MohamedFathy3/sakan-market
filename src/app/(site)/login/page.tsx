import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/forms/auth-forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false } };

export default function Page() {
  return (
    <Card className="mx-auto grid max-w-md gap-4 p-6">
      <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
      <Suspense>
        <LoginForm />
      </Suspense>
      <Link href="/register" className="text-center text-sm font-semibold text-primary">مفيش حساب؟ سجل دلوقتي</Link>
    </Card>
  );
}
