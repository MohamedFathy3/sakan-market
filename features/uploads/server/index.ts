import "server-only";
import { store } from "@/lib/server/store";
import { UploadService } from "./upload.service";

export const uploadService = new UploadService(store.uploads);
