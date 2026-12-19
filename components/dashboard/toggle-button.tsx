import { Button } from "@/components/ui/button";

export function ToggleButton({ active, onToggle }: { active: boolean; onToggle: (active: boolean) => void }) {
  return <Button variant={active ? "outline" : "default"} onClick={() => onToggle(!active)}>{active ? "إيقاف" : "تشغيل"}</Button>;
}
