import "server-only";
import { store } from "@/lib/server/store";
import { UploadService } from "./upload.service";

export const uploadService = new UploadService(store.uploads);
// تخزين خاص لصور الهوية: مالوش رابط عام، وبيتقري من خلال صلاحيات الحساب بس
export const identityUploads = new UploadService(store.identityDocs);
