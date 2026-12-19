"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { loginSchema, registerSchema } from "@/features/auth/schemas/auth.schema";
import { authService } from "@/features/auth/services/auth.service";
import { ROLE_LABELS, type User } from "@/features/auth/types/auth.types";
import { GenericForm } from "@/components/forms/generic-form";

function useEnter() {
  const router = useRouter();
  const { setUser } = useAuth();
  const next = useSearchParams().get("next");
  return (user: User) => {
    setUser(user);
    // مسارات داخلية بس
    router.replace(next?.startsWith("/dashboard") ? next : "/dashboard");
  };
}

export function LoginForm() {
  const enter = useEnter();
  return (
    <GenericForm
      schema={loginSchema}
      fields={[
        { name: "email", label: "الإيميل", type: "email" },
        { name: "password", label: "كلمة المرور", type: "password" },
      ]}
      defaultValues={{ email: "", password: "" }}
      submitLabel="دخول"
      onSubmit={async (dto) => enter(await authService.login(dto))}
    />
  );
}

export function RegisterForm() {
  const enter = useEnter();
  return (
    <GenericForm
      schema={registerSchema}
      fields={[
        { name: "name", label: "الاسم" },
        { name: "email", label: "الإيميل", type: "email" },
        { name: "phone", label: "رقم الموبايل", type: "tel" },
        { name: "password", label: "كلمة المرور", type: "password" },
        { name: "role", label: "نوع الحساب", type: "select", options: (["owner", "company", "sales"] as const).map((value) => ({ value, label: ROLE_LABELS[value] })) },
      ]}
      defaultValues={{ name: "", email: "", phone: "", password: "", role: "owner" }}
      submitLabel="إنشاء حساب"
      onSubmit={async (dto) => enter(await authService.register(dto))}
    />
  );
}
