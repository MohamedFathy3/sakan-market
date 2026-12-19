"use client";
import type { FieldValues } from "react-hook-form";
import type { z } from "zod";
import { GenericForm, type FieldConfig } from "@/components/forms/generic-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props<T extends FieldValues> {
  schema: z.ZodType<T, T>;
  fields: FieldConfig<T>[];
  heading: string;
  submitLabel: string;
  defaultValues: T;
  formKey: string;
  editing: boolean;
  onCancel: () => void;
  onSubmit: (dto: T) => Promise<unknown>;
}

// كارت الفورم المشترك بين شاشات الـ CRUD: عنوان + إلغاء التعديل + الفورم
export function CrudFormCard<T extends FieldValues>({ schema, fields, heading, submitLabel, defaultValues, formKey, editing, onCancel, onSubmit }: Props<T>) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">{heading}</h2>
        {editing && <Button variant="outline" onClick={onCancel}>إلغاء التعديل</Button>}
      </div>
      <GenericForm key={formKey} schema={schema} fields={fields} columns={2} defaultValues={defaultValues as never} submitLabel={submitLabel} onSubmit={onSubmit} />
    </Card>
  );
}
