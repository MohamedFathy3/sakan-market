"use client";

import { useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import type { User } from "@/features/auth/types/auth.types";
import { uploadService } from "@/features/uploads/services/upload.service";
import { api } from "@/lib/api-client";

const MAX_MB = 4;

// صورة المسوق اللي بتظهر للعملاء فوق في صفحته
export function AvatarPicker() {
  const { user, setUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (!user) return null;

  const save = async (avatarUrl: string) => {
    setUser(await api.patch<User>("/me/profile", { avatarUrl }));
    setMessage(avatarUrl ? "اتحفظت الصورة ✓" : "اتشالت الصورة");
  };

  const pick = async (file?: File) => {
    if (!file) return;
    if (file.size > MAX_MB * 1024 * 1024) return setMessage(`الصورة لازم تكون أقل من ${MAX_MB} ميجا`);
    setBusy(true);
    setMessage("");
    try {
      const { url } = await uploadService.upload(file);
      await save(url);
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="prof-avatar">
      <span className="prof-avatar-pic"><img src={user.avatarUrl || "/young-bearded-man-with-striped-shirt_273609-5677.avif"} alt={user.avatarUrl ? "صورتك" : "الصورة الافتراضية"} /></span>
      <span className="prof-avatar-t">
        <b>صورتك في صفحتك</b>
        <small>بتظهر للعميل فوق جنب اسمك. صورة واضحة لوشك بتخلّي العميل يثق فيك أكتر.</small>
        <span className="prof-avatar-btns">
          <label>
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            {busy ? "بترفع..." : user.avatarUrl ? "غيّر الصورة" : "ارفع صورتك"}
          </label>
          {user.avatarUrl && !busy && <button type="button" onClick={() => save("").catch((e) => setMessage((e as Error).message))}>شيلها</button>}
          {message && <small role="status">{message}</small>}
        </span>
      </span>
    </div>
  );
}
