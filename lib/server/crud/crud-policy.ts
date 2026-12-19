import "server-only";
import type { Entity } from "./repository";

export interface Violation {
  message: string;
  status: 404 | 409 | 422;
}

// قواعد الشغل الخاصة بكل نوع. الكنترولر بيسأل السياسة ومبيعرفش تفاصيلها (OCP):
// نوع جديد = سياسة جديدة من غير تعديل الكنترولر.
export interface CrudPolicy<T extends Entity, Dto> {
  readonly notFound: string;
  readonly created: string;
  build(dto: Dto): T;
  toChanges(dto: Dto): Partial<T>;
  // current موجود في التعديل بس
  validate(dto: Dto, current?: T): Promise<Violation | null>;
  canRemove(item: T): Promise<Violation | null>;
}
