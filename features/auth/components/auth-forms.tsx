"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { useEffect, useState, type FormEvent } from "react";
import { loginSchema, nationalIdProblem, publicRegisterSchema } from "@/features/auth/schemas/auth.schema";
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

type DocKey = "front" | "back" | "selfie";
const DOCS: { key: DocKey; label: string; hint: string; required: boolean; capture?: "user" | "environment" }[] = [
  { key: "front", label: "البطاقة (الوش)", hint: "الصورة والاسم واضحين", required: true, capture: "environment" },
  { key: "back", label: "البطاقة (الضهر)", hint: "اختياري", required: false, capture: "environment" },
  { key: "selfie", label: "صورة شخصية", hint: "وشك واضح ومن غير نضارة شمس", required: true, capture: "user" },
];
const MAX_MB = 4;

// خانة صورة: بتعرض الصورة اللي اختارها قبل الإرسال
function DocPicker({ doc, file, onPick }: { doc: (typeof DOCS)[number]; file?: File; onPick: (file?: File) => void }) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file) return setPreview("");
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <label className={`reg-doc ${file ? "has" : ""} ${doc.key === "selfie" ? "is-selfie" : ""}`}>
      <input type="file" accept="image/jpeg,image/png,image/webp" capture={doc.capture} hidden onChange={(e) => onPick(e.target.files?.[0])} />
      {preview ? <img src={preview} alt={doc.label} /> : (
        <span className="reg-doc-empty">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
            <path d={doc.key === "selfie" ? "M12 4a4 4 0 1 1 0 8a4 4 0 1 1 0-8M4 21c0-4 3.6-6 8-6s8 2 8 6" : "M3 6h18v12H3zM7 10.5a1.5 1.5 0 1 1 0 .01M11 10h6M11 13h4M6 15h4"} />
          </svg>
        </span>
      )}
      <span className="reg-doc-t"><b>{doc.label}</b><small>{file ? "دوس عشان تغيّرها" : doc.hint}</small></span>
    </label>
  );
}

export function RegisterForm() {
  const enter = useEnter();
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "", role: "owner", nationalId: "" });
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof values, v: string) => { setError(""); setValues((x) => ({ ...x, [k]: v })); };
  const digits = values.nationalId.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\D/g, "");
  const idProblem = digits.length === 14 ? nationalIdProblem(digits) : "";

  const pick = (key: DocKey, file?: File) => {
    setError("");
    if (file && file.size > MAX_MB * 1024 * 1024) return setError(`الصورة لازم تكون أقل من ${MAX_MB} ميجا`);
    setFiles((f) => ({ ...f, [key]: file }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const checked = publicRegisterSchema.safeParse({ ...values, nationalId: digits });
    if (!checked.success) return setError(checked.error.issues[0].message);
    const missing = DOCS.find((d) => d.required && !files[d.key]);
    if (missing) return setError(`ارفع صورة ${missing.label}`);
    const form = new FormData();
    Object.entries(checked.data).forEach(([k, v]) => form.append(k, String(v)));
    DOCS.forEach((d) => files[d.key] && form.append(d.key, files[d.key]!));
    setBusy(true);
    try {
      enter(await authService.register(form));
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
  };

  const field = (k: keyof typeof values, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="reg-fld"><span>{label}</span><input className="reg-in" value={values[k]} onChange={(e) => set(k, e.target.value)} {...props} /></label>
  );

  return (
    <form className="reg" onSubmit={submit} noValidate>
      <fieldset className="reg-sec">
        <legend>بياناتك</legend>
        {field("name", "الاسم بالكامل", { autoComplete: "name", maxLength: 60 })}
        <div className="reg-two">
          {field("phone", "رقم الموبايل", { type: "tel", inputMode: "numeric", dir: "ltr", autoComplete: "tel", placeholder: "01xxxxxxxxx" })}
          <label className="reg-fld"><span>نوع الحساب</span>
            <select className="reg-in" value={values.role} onChange={(e) => set("role", e.target.value)}>
              {(["owner", "company", "sales", "broker"] as const).map((value) => <option key={value} value={value}>{ROLE_LABELS[value]}</option>)}
            </select>
          </label>
        </div>
        {field("email", "الإيميل", { type: "email", dir: "ltr", autoComplete: "email" })}
        {field("password", "كلمة المرور", { type: "password", autoComplete: "new-password", placeholder: "6 حروف على الأقل" })}
      </fieldset>

      <fieldset className="reg-sec">
        <legend>إثبات الهوية</legend>
        <label className="reg-fld">
          <span>الرقم القومي</span>
          <input className={`reg-in reg-nid ${idProblem ? "bad" : digits.length === 14 ? "good" : ""}`} inputMode="numeric" dir="ltr" maxLength={20} value={values.nationalId}
            placeholder="14 رقم زي ما هو في البطاقة" onChange={(e) => set("nationalId", e.target.value)} />
          <small className={idProblem ? "bad" : ""}>{idProblem || (digits.length === 14 ? "✓ الرقم سليم" : `${digits.length} / 14`)}</small>
        </label>
        <div className="reg-docs">
          {DOCS.map((doc) => <DocPicker key={doc.key} doc={doc} file={files[doc.key]} onPick={(file) => pick(doc.key, file)} />)}
        </div>
        <p className="reg-privacy">🔒 الصور والرقم القومي بيوصلوا للإدارة بس عشان تتأكد من هويتك، ومش بيظهروا لأي حد على الموقع.</p>
      </fieldset>

      {error && <p role="alert" className="reg-error">{error}</p>}
      <button type="submit" className="reg-submit" disabled={busy}>{busy ? "بيتعمل الحساب..." : "إنشاء حساب"}</button>
    </form>
  );
}
