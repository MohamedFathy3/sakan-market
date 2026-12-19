import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/auth-forms";

export function LoginPage() {
  return (
    <AuthShell title="تسجيل الدخول" subtitle="أهلاً بيك تاني، ادخل على حسابك." switchHref="/register" switchLabel="مفيش حساب؟ سجل دلوقتي">
      <LoginForm />
    </AuthShell>
  );
}
