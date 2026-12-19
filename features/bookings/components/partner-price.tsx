"use client";
import { useAuth } from "@/features/auth/context/auth-context";
import { partnerCut } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";

// السعر للجميع، ولو الزائر شركة أو موظف شركة بيتخصم عليه نسبة الشركة اللي حددها الأدمن
export function usePartnerPrice(price: number) {
  const percent = useAuth().user?.partnerDiscount ?? 0;
  return { percent, final: price - partnerCut(price, percent) };
}

export function PartnerPrice({ price, unit }: { price: number; unit?: string }) {
  const { percent, final } = usePartnerPrice(price);
  return (
    <>
      {percent > 0 && <s className="partner-old">{formatPrice(price)}</s>}
      {formatPrice(final)}
      {unit && <small> {unit}</small>}
      {percent > 0 && <b className="partner-tag">خصم الشركات {percent}٪</b>}
    </>
  );
}
