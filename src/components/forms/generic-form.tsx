"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";

export interface FieldConfig<T> {
  name: Path<T & FieldValues>;
  label: string;
  type?: "text" | "email" | "password" | "number" | "textarea" | "select" | "tel";
  options?: { value: string; label: string }[];
}

interface Props<T extends FieldValues> {
  schema: z.ZodType<T, T>;
  fields: NoInfer<FieldConfig<T>>[];
  defaultValues: NoInfer<DefaultValues<T>>;
  submitLabel: string;
  onSubmit: (dto: T) => Promise<unknown>;
}

// أي فورم = schema + قايمة fields. اللي بيطلع object جاهز يتبعت للـ API.
export function GenericForm<T extends FieldValues>({ schema, fields, defaultValues, submitLabel, onSubmit }: Props<T>) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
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

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {fields.map(({ name, label, type = "text", options }) => {
        const props = {
          id: name,
          "aria-invalid": !!errors[name],
          ...register(name, type === "number" ? { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) } : {}),
        };
        return (
          <div key={name} className="grid gap-1">
            <label htmlFor={name} className="text-sm font-semibold">{label}</label>
            {type === "textarea" ? (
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
      })}
      {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
      <Button disabled={isSubmitting}>{isSubmitting ? "لحظة..." : submitLabel}</Button>
    </form>
  );
}
