import { ServicePage } from "@/features/home/components/service-page";

export function FinishingPage() {
  return <ServicePage title="خدمات التشطيب" intro="من المعاينة لحد التسليم." image="/images/modern-house.jpg" items={[
    { title: "معاينة وتصميم", text: "نعاين الوحدة ونتفق على التصميم والخامات." },
    { title: "تنفيذ", text: "سباكة وكهرباء ودهانات وأرضيات حسب المتفق عليه." },
    { title: "تسليم", text: "مراجعة كل بند معاك قبل الاستلام." },
  ]} />;
}
