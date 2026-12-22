"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, type Control, type DefaultValues, type FieldPathValue, type FieldValues, type Path } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api-client";
import { LookupField, type LookupChoice } from "./lookup-field";
import { PhotoPicker } from "./photo-picker";

export interface FieldConfig<T> {
  name: Path<T & FieldValues>;
  label: string;
  type?: "text" | "email" | "password" | "number" | "textarea" | "select" | "checkboxes" | "tel" | "date" | "photos" | "photo" | "lookup" | "checkbox";
  // lookup: بحث بيملا الحقول دي كلها من اختيار واحد
  lookup?: { fills: Path<T & FieldValues>[]; choices: LookupChoice[]; summary: (values: T) => string; placeholder?: string; empty?: string };
  options?: { value: string; label: string }[] | ((values: T) => { value: string; label: string }[]);
  disabled?: (values: T) => boolean;
  clearOnChange?: Path<T>[];
  wide?: boolean; // ياخد الصف كله في الفورم أبو عمودين
  section?: string; // الحقول المتتالية بنفس الاسم بتتجمع في كارت واحد
  // بيظهر بس لما حقل تاني يبقى بالقيمة دي (ولو أكتر من شرط لازم كلهم)
  showWhen?: { field: string; equals: string } | { field: string; equals: string }[];
}

function PhotosField<T extends FieldValues>({ name, control, single }: { name: Path<T>; control: Control<T>; single?: boolean }) {
  const { field } = useController({ name, control });
  return <PhotoPicker id={name} single={single} value={field.value as string | undefined} onChange={field.onChange} />;
}

function CheckboxesField<T extends FieldValues>({ name, control, options, labelId }: {
  name: Path<T>;
  control: Control<T>;
  options: { value: string; label: string }[];
  labelId: string;
}) {
  const { field } = useController({ name, control });
  const current: unknown = field.value;
  const selected: string[] = Array.isArray(current) ? current.filter((value): value is string => typeof value === "string") : [];

  return (
    <div role="group" aria-labelledby={labelId} className="grid gap-2 sm:grid-cols-2">
      {options.length ? options.map((option, index) => {
        const id = `${name}-${index}`;
        return (
          <label key={option.value} htmlFor={id} className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm">
            <input
              id={id}
              type="checkbox"
              checked={selected.includes(option.value)}
              onChange={(event) => field.onChange(
                event.target.checked
                  ? [...selected, option.value]
                  : selected.filter((value) => value !== option.value),
              )}
            />
            {option.label}
          </label>
        );
      }) : <p className="text-sm text-muted">مفيش اختيارات متاحة حاليًا.</p>}
    </div>
  );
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
  const { control, register, handleSubmit, setError, setValue, watch, formState: { errors, isSubmitting } } = useForm<T>({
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

  const visible = fields.filter((f) => !f.showWhen || [f.showWhen].flat().every((w) => String(watch(w.field as Path<T>) ?? "") === w.equals));
  const gridClass = columns === 2 ? "grid gap-4 sm:grid-cols-2" : "grid gap-4";

  const renderField = ({ name, label, type = "text", options, disabled, clearOnChange, wide, lookup }: FieldConfig<T>) => {
    if (type === "lookup" && lookup) {
      return (
        <div key={name} className={`grid content-start gap-1 ${wide ? "col-span-full" : ""}`}>
          <label htmlFor={`${name}-search`} className="text-sm font-semibold">{label}</label>
          {lookup.fills.map((field) => <input key={field} type="hidden" {...register(field)} />)}
          <LookupField
            id={`${name}-search`}
            choices={lookup.choices}
            summary={lookup.summary(watch())}
            placeholder={lookup.placeholder}
            empty={lookup.empty}
            invalid={!!errors[name]}
            onChoose={(values) => lookup.fills.forEach((field) => setValue(field, (values[field] ?? "") as FieldPathValue<T, typeof field>, { shouldDirty: true, shouldValidate: true }))}
          />
          {errors[name] && <p className="text-sm text-destructive">{String(errors[name]?.message)}</p>}
        </div>
      );
    }

    if (type === "checkboxes") {
      const choices = typeof options === "function" ? options(watch()) : options ?? [];
      const labelId = `${name}-label`;
      return (
        <div key={name} className={`grid content-start gap-1 ${wide ? "col-span-full" : ""}`}>
          <span id={labelId} className="text-sm font-semibold">{label}</span>
          <CheckboxesField name={name} control={control} options={choices} labelId={labelId} />
          {errors[name] && <p className="text-sm text-destructive">{String(errors[name]?.message)}</p>}
        </div>
      );
    }

    // خانة اختيار واحدة: «مجانية» مثلاً
    if (type === "checkbox") {
      return (
        <div key={name} className={`grid content-start gap-1 ${wide ? "col-span-full" : ""}`}>
          <label className="form-check"><input type="checkbox" id={name} {...register(name)} />{label}</label>
          {errors[name] && <p className="text-sm text-destructive">{String(errors[name]?.message)}</p>}
        </div>
      );
    }

    const props = {
      id: name,
      "aria-invalid": !!errors[name],
      ...register(name, type === "number" ? { setValueAs: (v) => (v === "" || v == null ? undefined : Number(v)) } : {}),
    };
    const choices = typeof options === "function" ? options(watch()) : options ?? [];
    return (
      <div key={name} className={`grid content-start gap-1 ${wide ? "col-span-full" : ""}`}>
        <label htmlFor={name} className="text-sm font-semibold">{label}</label>
        {type === "photos" || type === "photo" ? (
          <PhotosField name={name} control={control} single={type === "photo"} />
        ) : type === "textarea" ? (
          <textarea rows={4} className={`${controlClass} h-auto py-2`} {...props} />
        ) : type === "select" ? (
          <select
            className={controlClass}
            {...props}
            value={String(watch(name) ?? "")}
            disabled={disabled?.(watch())}
            onChange={(event) => {
              props.onChange(event);
              clearOnChange?.forEach((dependentField) => setValue(
                dependentField,
                "" as FieldPathValue<T, typeof dependentField>,
                { shouldDirty: true, shouldValidate: true },
              ));
            }}
          >
            {choices.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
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
