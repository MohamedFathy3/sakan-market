"use client";
import { useAuth } from "@/features/auth/context/auth-context";
import { PROMOTION_COSTS, PROMOTION_LABELS } from "../config/costs";

const format = (n: number) => new Intl.NumberFormat("ar-EG").format(n);

// رصيد نقاط المالك وتكلفة التمييز
export function PointsBalance() {
  const { user } = useAuth();
  if (user?.role !== "owner" && user?.role !== "company") return null;
  return (
    <div className="points-card">
      <div>
        <small>رصيد نقاطك</small>
        <p><strong>{format(user.points ?? 0)}</strong> نقطة</p>
      </div>
      <small>
        {(Object.keys(PROMOTION_COSTS) as (keyof typeof PROMOTION_COSTS)[]).map((kind) => `${PROMOTION_LABELS[kind]}: ${format(PROMOTION_COSTS[kind])} نقطة`).join(" • ")}
        <br />النقاط بيضيفها لك الأدمن، وبتصرفها على تمييز وحداتك من صفحة الوحدات.
      </small>
    </div>
  );
}
