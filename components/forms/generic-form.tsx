"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, type Control, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import { PhotoPicker } from "./photo-picker";

export interface FieldConfig<T> {
  name: Path<T & FieldValues>;
  label: string;
  type?: "text" | "email" | "password" | "number" | "textarea" | "select" | "tel" | "date" | "photos" | "photo";
  options?: { value: string; label: string }[];
  wide?: boolean; // ياخد الصف كله في الفورم أبو عمودين
  section?: string; // الحقول المتتالية بنفس الاسم بتتجمع في كارت واحد
  showWhen?: { field: string; equals: string }; // بيظهر بس لما حقل تاني يبقى بالقيمة دي
}

function PhotosField<T extends FieldValues>({ name, control, single }: { name: Path<T>; control: Control<T>; single?: boolean }) {
  const { field } = useController({ name, control });
  return <PhotoPicker id={name} single={single} value={field.value as string | undefined} onChange={field.onChange} />;
}

interface Props<T extends FieldValues> {
  schema: z.ZodType<T, T>;
  fields: NoInfer<FieldConfig<T>>[];
  defaultValues: NoInfer<DefaultValues<T>>;
  submitLabel: string;
  onSubmit: (dto: T) => Promise<unknown>;
  columns?: 1 | 2;
}

// أي فورم = schema + قايمة fields. اللي بيطلع object جاهز يتبعت للـ API.
export function GenericForm<T extends FieldValues>({ schema, fields, defaultValues, submitLabel, onSubmit, columns = 1 }: Props<T>) {
  const { control, register, handleSubmit, setError, watch, formState: { errors, isSubmitting } } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
    shouldUnregister: true, // الحقل المخفي مبيتبعتش
  });

  const submit = handleSubmit(async (dto) => {
    try {
      await onSubmit(dto);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      Object.entries(error.errors ?? {}).forEach(([name, messages]) =>
        setError(name as Path<T>, { message: messages[0] }),
      );
      setError("root", { message: error.message });
    }
  });

  const visible = fields.filter((f) => !f.showWhen || String(watch(f.showWhen.field as Path<T>) ?? "") === f.showWhen.equals);
  const gridClass = columns === 2 ? "grid gap-4 sm:grid-cols-2" : "grid gap-4";

  const renderField = ({ name, label, type = "text", options, wide }: FieldConfig<T>) => {
    const props = {
      id: name,
      "aria-invalid": !!errors[name],
      ...register(name, type === "number" ? { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) } : {}),
    };
    return (
      <div key={name} className={`grid content-start gap-1 ${wide ? "col-span-full" : ""}`}>
        <label htmlFor={name} className="text-sm font-semibold">{label}</label>
        {type === "photos" || type === "photo" ? (
          <PhotosField name={name} control={control} single={type === "photo"} />
        ) : type === "textarea" ? (
          <textarea rows={4} className={`${controlClass} h-auto py-2`} {...props} />
        ) : type === "select" ? (
          <select className={controlClass} {...props}>
            {options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <Input type={type} {...props} />
        )}
        {errors[name] && <p className="text-sm text-destructive">{String(errors[name]?.message)}</p>}
      </div>
    );
  };

  // الحقول المتتالية في نفس الـ section بتتجمع في كارت
  const groups = visible.reduce<{ section?: string; items: FieldConfig<T>[] }[]>((acc, field) => {
    const last = acc.at(-1);
    if (last && last.section === field.section) last.items.push(field);
    else acc.push({ section: field.section, items: [field] });
    return acc;
  }, []);

  return (
    <form onSubmit={submit} noValidate className={gridClass}>
      {groups.map((group, index) =>
        group.section ? (
          <fieldset key={`${group.section}-${index}`} className={`form-card col-span-full ${gridClass}`}>
            <legend>{group.section}</legend>
            {group.items.map(renderField)}
          </fieldset>
        ) : group.items.map(renderField),
      )}
      {errors.root && <p role="alert" className="col-span-full text-sm text-destructive">{errors.root.message}</p>}
      <Button disabled={isSubmitting} className="col-span-full">{isSubmitting ? "لحظة..." : submitLabel}</Button>
    </form>
  );
}
