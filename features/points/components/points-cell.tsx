"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { grantPointsSchema } from "../schemas/points.schema";
import { usePointsMutations } from "../hooks/use-points";
import type { User } from "@/features/auth/types/auth.types";

// خانة الأدمن: رصيد المالك + زرار إضافة نقاط (الرقم السالب بيخصم)
export function PointsCell({ user }: { user: User }) {
  const { grant } = usePointsMutations();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const submit = async () => {
    const parsed = grantPointsSchema.safeParse({ amount: amount === "" ? undefined : Number(amount) });
    if (!parsed.success) return setMessage(parsed.error.issues[0].message);
    try {
      await grant.mutateAsync({ userId: user.id, amount: parsed.data.amount });
      setAmount("");
      setMessage("");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <div className="grid gap-1">
      <b>{new Intl.NumberFormat("ar-EG").format(user.points ?? 0)} نقطة</b>
      <div className="flex gap-1">
        <Input type="number" className="h-9 w-24" value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} placeholder="+/- نقاط" aria-label={`نقاط ${user.name}`} />
        <Button type="button" variant="outline" disabled={grant.isPending} onClick={submit}>ضيف</Button>
      </div>
      {message && <small role="alert" className="text-destructive">{message}</small>}
    </div>
  );
}
