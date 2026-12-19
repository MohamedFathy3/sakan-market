import "server-only";
import { randomUUID } from "node:crypto";
import { HttpError } from "@/lib/server/errors";
import type { CreateUserDto, LoginDto, RegisterDto } from "../schemas/auth.schema";
import type { StoredUser, User } from "../types/auth.types";
import type { PasswordHasher } from "./password-hasher";
import type { UserPresenter } from "./user-presenter";
import type { UserRepository } from "./user.repository";

// قواعد الحسابات: تسجيل، دخول، إنشاء مستخدمين، وخصم الشركات
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly presenter: UserPresenter,
  ) {}

  login({ email, password }: LoginDto) {
    const user = this.users.findByEmail(email);
    if (!user || !this.hasher.verify(password, user.passwordHash)) throw new HttpError("الإيميل أو كلمة المرور غلط", 401);
    return user;
  }

  register(dto: RegisterDto) {
    return this.insert({ name: dto.name, email: dto.email, phone: dto.phone, role: dto.role }, dto.password);
  }

  // الأدمن بيضيف أي دور، والشركة بتضيف سيلز تابعين ليها بس
  createUser(actor: User, dto: CreateUserDto) {
    const byCompany = actor.role === "company";
    return this.insert(
      {
        name: dto.name, email: dto.email, phone: dto.phone,
        role: byCompany ? "sales" : dto.role,
        companyId: byCompany ? actor.id : undefined,
        discount: !byCompany && dto.role === "company" ? (dto.discount ?? 0) : undefined, // الأدمن بس بيحدده
      },
      dto.password,
    );
  }

  listFor(actor: User) {
    const list = actor.role === "admin" ? this.users.findAll() : this.users.findAll().filter((u) => u.companyId === actor.id);
    return list.map((u) => this.presenter.toPublic(u));
  }

  setCompanyDiscount(id: string, discount: number) {
    const company = this.users.findById(id);
    if (!company || company.role !== "company") throw HttpError.notFound("الشركة مش موجودة");
    company.discount = discount;
    return this.presenter.toPublic(company);
  }

  toPublic(user: StoredUser) {
    return this.presenter.toPublic(user);
  }

  private insert(fields: Omit<StoredUser, "id" | "passwordHash" | "email"> & { email: string }, password: string) {
    const email = fields.email.toLowerCase();
    if (this.users.findByEmail(email)) throw HttpError.conflict("الإيميل متسجل قبل كده");
    return this.users.add({ ...fields, email, id: randomUUID(), passwordHash: this.hasher.hash(password) });
  }
}
