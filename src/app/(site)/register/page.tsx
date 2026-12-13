import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RegisterForm } from "@/components/forms/auth-forms";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "إنشاء حساب", robots: { index: false } };

export default function Page() {
  return (
    <Card className="mx-auto grid max-w-md gap-4 p-6">
      <h1 className="text-2xl font-bold">إنشاء حساب</h1>
      <Suspense>
        <RegisterForm />
      </Suspense>
      <Link href="/login" className="text-center text-sm font-semibold text-primary">عندك حساب؟ ادخل</Link>
    </Card>
  );
}
