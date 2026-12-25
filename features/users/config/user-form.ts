import type { FieldConfig } from "@/components/forms/generic-form";
import type { CreateUserDto } from "@/features/auth/schemas/auth.schema";
import { ROLE_LABELS } from "@/features/auth/types/auth.types";

const base: FieldConfig<CreateUserDto>[] = [
  { name: "name", label: "الاسم" },
  { name: "phone", label: "رقم الموبايل", type: "tel" },
  { name: "email", label: "الإيميل", type: "email" },
  { name: "password", label: "كلمة المرور", type: "password" },
];

// الأدمن بيحدد النوع وخصم الشركة، والشركة بتضيف سيلز بس
const adminOnly: FieldConfig<CreateUserDto>[] = [
  { name: "role", label: "النوع", type: "select", wide: true, options: (["sales", "super_sales", "broker", "company", "owner", "cleaner"] as const).map((value) => ({ value, label: ROLE_LABELS[value] })) },
  { name: "discount", label: "خصم الشركة ٪ (من 0 لـ 50)", type: "number", showWhen: { field: "role", equals: "company" } },
];

export const userFields = (admin: boolean) => (admin ? [...base, ...adminOnly] : base);
