import "server-only";
import { randomUUID } from "node:crypto";
import { HttpError } from "@/lib/server/errors";
import { ImageSniffer } from "./image-sniffer";

export interface StoredImage { type: string; bytes: ArrayBuffer }

const MAX_SIZE = 4 * 1024 * 1024;
const MAX_FILES = 200;

// رفع الصور (تخزين تجريبي في الذاكرة)
export class UploadService {
  constructor(private readonly images: Map<string, StoredImage>) {}

  async save(file: unknown) {
    if (!(file instanceof File) || file.size > MAX_SIZE) throw HttpError.invalid("الصورة لازم تكون أقل من 4 ميجا");
    const bytes = await file.arrayBuffer();
    const type = ImageSniffer.detect(new Uint8Array(bytes));
    if (!type) throw HttpError.invalid("ارفع صورة JPG أو PNG أو WEBP");
    if (this.images.size >= MAX_FILES) throw new HttpError("مساحة الصور التجريبية اتملت، أعد تشغيل السيرفر", 507);
    const id = randomUUID();
    this.images.set(id, { type, bytes });
    return `/api/uploads/${id}`;
  }

  // نفس الفحص، بس بيرجّع المفتاح بس (للتخزين الخاص)
  async saveKey(file: unknown) {
    return (await this.save(file)).split("/").pop()!;
  }

  delete(id: string) {
    this.images.delete(id);
  }

  get(id: string) {
    const image = this.images.get(id);
    if (!image) throw HttpError.notFound("الصورة مش موجودة");
    return image;
  }
}
