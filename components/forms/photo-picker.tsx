"use client";

import { useState, type ChangeEvent } from "react";
import { ApiError } from "@/lib/api-client";
import { splitLines } from "@/lib/text";
import { uploadService } from "@/features/uploads/services/upload.service";

// القيمة: لينك في كل سطر، وأول واحد هو الغلاف
export function PhotoPicker({ id, value, single, onChange }: { id: string; single?: boolean; value?: string; onChange: (value: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const photos = splitLines(value);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    setBusy(true);
    setError("");
    const added = single ? [] : [...photos];
    try {
      for (const file of files) added.push((await uploadService.upload(file)).url);
    } catch (failure) {
      if (!(failure instanceof ApiError)) throw failure;
      setError(failure.message);
    } finally {
      if (added.length) onChange(added.join("\n"));
      setBusy(false);
    }
  };

  return (
    <div className="photo-picker">
      {photos.map((photo, index) => (
        <figure key={photo + index}>
          <img src={photo} alt={`صورة ${index + 1}`} />
          {index === 0 ? <figcaption>الغلاف</figcaption> : (
            <button type="button" className="photo-cover" onClick={() => onChange([photo, ...photos.filter((_, i) => i !== index)].join("\n"))}>خليها الغلاف</button>
          )}
          <button type="button" className="photo-remove" aria-label="امسح الصورة" onClick={() => onChange(photos.filter((_, i) => i !== index).join("\n"))}>×</button>
        </figure>
      ))}
      <label htmlFor={id} className="photo-add">
        {busy ? "بيرفع..." : single ? "+ ارفع صورة" : "+ ارفع صور"}
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" multiple={!single} disabled={busy} onChange={upload} />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
