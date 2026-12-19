import { ServicePage } from "@/features/home/components/service-page";

export function FurnishingPage() {
  return <ServicePage title="خدمات الفرش" intro="جهز وحدتك للسكن أو للإيجار." image="/images/modern-living.jpg" items={[
    { title: "اختيار الطقم", text: "نرشح فرش مناسب للمساحة والميزانية." },
    { title: "الأجهزة والتجهيزات", text: "أجهزة المطبخ والتكييف والمفروشات." },
    { title: "التركيب", text: "توصيل وتركيب وتجهيز الوحدة للاستخدام." },
  ]} />;
}
