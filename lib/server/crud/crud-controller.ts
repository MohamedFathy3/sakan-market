import "server-only";
import type { z } from "zod";
import type { Role } from "@/features/auth/types/auth.types";
import { toggleSchema } from "@/schemas/common";
import { requireRole } from "../guard";
import { fail, ok, parseBody } from "../http";
import type { CrudPolicy } from "./crud-policy";
import type { Entity, Repository } from "./repository";

export type RouteContext = { params: Promise<{ id: string }> };

// الـ CRUD الكامل (قائمة، إضافة، تعديل، تشغيل/إيقاف، حذف) في مكان واحد.
// الـ route files بتكتفي بتوصيل الـ HTTP methods بالدوال دي.
export class CrudController<T extends Entity & { active: boolean }, S extends z.ZodType> {
  constructor(
    private readonly repository: Repository<T>,
    private readonly schema: S,
    private readonly policy: CrudPolicy<T, z.infer<S>>,
    private readonly roles: Role[],
  ) {}

  async list() {
    const { error } = await requireRole(this.roles);
    return error ?? ok(await this.repository.findAll());
  }

  async create(request: Request) {
    const { error } = await requireRole(this.roles);
    if (error) return error;
    const body = await parseBody(request, this.schema);
    if (body.error) return body.error;
    const violation = await this.policy.validate(body.data);
    if (violation) return fail(violation.message, violation.status);
    return ok(await this.repository.add(this.policy.build(body.data)), this.policy.created, 201);
  }

  async update(request: Request, { params }: RouteContext) {
    const found = await this.find(params);
    if (found.error) return found.error;
    const body = await parseBody(request, this.schema);
    if (body.error) return body.error;
    const violation = await this.policy.validate(body.data, found.item);
    if (violation) return fail(violation.message, violation.status);
    return ok(await this.repository.update(found.item.id, this.policy.toChanges(body.data)), "تم التعديل");
  }

  async setActive(request: Request, { params }: RouteContext) {
    const found = await this.find(params);
    if (found.error) return found.error;
    const body = await parseBody(request, toggleSchema);
    if (body.error) return body.error;
    return ok(await this.repository.update(found.item.id, { active: body.data.active } as Partial<T>), "تم التحديث");
  }

  async remove(_: Request, { params }: RouteContext) {
    const found = await this.find(params);
    if (found.error) return found.error;
    const violation = await this.policy.canRemove(found.item);
    if (violation) return fail(violation.message, violation.status);
    await this.repository.remove(found.item.id);
    return ok(null, "تم الحذف");
  }

  private async find(params: RouteContext["params"]) {
    const { error } = await requireRole(this.roles);
    if (error) return { error, item: null };
    const item = await this.repository.findById((await params).id);
    return item ? { error: null, item } : { error: fail(this.policy.notFound, 404), item: null };
  }
}
