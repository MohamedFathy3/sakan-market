import "server-only";

export interface Entity {
  id: string;
}

// واجهة التخزين: الكنترولر بيعتمد عليها مش على الـ store (DIP).
// لما الداتا تتنقل لقاعدة بيانات نكتب تنفيذ جديد من غير ما نلمس الكنترولر.
export interface Repository<T extends Entity> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | undefined>;
  add(item: T): Promise<T>;
  update(id: string, changes: Partial<T>): Promise<T>;
  remove(id: string): Promise<void>;
}

// تخزين في الذاكرة فوق array موجودة (الـ store)
export class InMemoryRepository<T extends Entity> implements Repository<T> {
  constructor(private readonly items: () => T[]) {}

  async findAll() { return [...this.items()]; }
  async findById(id: string) { return this.items().find((item) => item.id === id); }
  async add(item: T) { this.items().unshift(item); return item; }
  async update(id: string, changes: Partial<T>) {
    const item = this.items().find((i) => i.id === id);
    if (!item) throw new Error(`Entity ${id} not found`);
    return Object.assign(item, changes);
  }
  async remove(id: string) {
    const list = this.items();
    const index = list.findIndex((item) => item.id === id);
    if (index >= 0) list.splice(index, 1);
  }
}
