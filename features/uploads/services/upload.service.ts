import { api } from "@/lib/api-client";

// رفع الصور (صور الوحدات وغيرها)
export class UploadService {
  upload(file: File) {
    const body = new FormData();
    body.append("file", file);
    return api.post<{ url: string }>("/uploads", body);
  }
}

export const uploadService = new UploadService();
