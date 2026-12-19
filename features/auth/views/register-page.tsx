import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/auth-forms";

export function RegisterPage() {
  return (
    <AuthShell title="إنشاء حساب" subtitle="سجل وابدأ انشر وحداتك." switchHref="/login" switchLabel="عندك حساب؟ ادخل">
      <RegisterForm />
    </AuthShell>
  );
}
