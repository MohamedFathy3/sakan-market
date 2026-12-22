"use client";
import { useRef, useState } from "react";
import { IDENTITY_DOC_LABELS, IDENTITY_STATUS_LABELS, ROLE_LABELS, type User } from "@/features/auth/types/auth.types";
import { useUserMutations } from "../hooks/use-users";

// الأدمن بيشوف الرقم القومي وصور البطاقة والصورة الشخصية، ويأكد الهوية أو يرفضها
export function IdentityReview({ user }: { user: User }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { reviewIdentity } = useUserMutations();
  const [note, setNote] = useState("");
  const [zoom, setZoom] = useState("");
  const [message, setMessage] = useState("");
  if (!user.identityStatus) return <span className="text-muted">—</span>;

  const decide = (status: "verified" | "rejected") => {
    if (status === "rejected" && !note.trim()) return setMessage("اكتب سبب الرفض عشان يوصل لصاحب الحساب");
    reviewIdentity.mutate({ id: user.id, status, note: note.trim() || undefined }, {
      onSuccess: () => { setMessage(""); dialog.current?.close(); },
      onError: (e) => setMessage(e.message),
    });
  };

  return (
    <>
      <button type="button" className={`id-pill st-${user.identityStatus}`} onClick={() => dialog.current?.showModal()}>
        {IDENTITY_STATUS_LABELS[user.identityStatus]} • شوف
      </button>
      <dialog ref={dialog} className="booking report-dialog" onClose={() => setZoom("")} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className="booking-body id-body">
          <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
          <h2>هوية {user.name}</h2>
          <p className="report-meta">{ROLE_LABELS[user.role]} • {user.phone} • {user.email}</p>
          <div className="id-number"><span>الرقم القومي</span><b dir="ltr">{user.nationalId}</b></div>
          <div className="id-docs">
            {(user.identityDocs ?? []).map((doc) => {
              const src = `/api/users/${user.id}/identity/${doc}`;
              return (
                <figure key={doc}>
                  <button type="button" onClick={() => setZoom(src)} aria-label={`كبّر ${IDENTITY_DOC_LABELS[doc]}`}><img src={src} alt={IDENTITY_DOC_LABELS[doc]} /></button>
                  <figcaption>{IDENTITY_DOC_LABELS[doc]}</figcaption>
                </figure>
              );
            })}
          </div>
          <p className="report-meta">اتأكد إن الاسم والصورة في البطاقة هما نفس الشخص في الصورة الشخصية، وإن الرقم القومي هو نفس اللي في البطاقة.</p>
          <span className={`id-pill st-${user.identityStatus}`}>الحالة دلوقتي: {IDENTITY_STATUS_LABELS[user.identityStatus]}{user.identityNote ? ` • ${user.identityNote}` : ""}</span>
          <label className="reg-fld"><span>سبب الرفض (لو هترفض)</span><input className="reg-in" value={note} maxLength={200} placeholder="مثال: صورة البطاقة مش واضحة" onChange={(e) => setNote(e.target.value)} /></label>
          {message && <p role="alert" className="reg-error">{message}</p>}
          <div className="id-actions">
            <button type="button" className="id-ok" disabled={reviewIdentity.isPending} onClick={() => decide("verified")}>✓ الهوية متأكدة</button>
            <button type="button" className="id-no" disabled={reviewIdentity.isPending} onClick={() => decide("rejected")}>ارفض</button>
          </div>
        </div>
        {zoom && (
          <div className="report-zoom" onClick={() => setZoom("")}>
            <img src={zoom} alt="صورة من الهوية" />
          </div>
        )}
      </dialog>
    </>
  );
}
