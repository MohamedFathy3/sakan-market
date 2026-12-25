import type { Metadata } from "next";
import { ServicesPage } from "@/features/content/views/services-page";

export const metadata: Metadata = {
  title: "خدمات التشطيب والفرش",
  description: "خدمات متكاملة لتشطيب وحدتك وفرشها وتجهيزها.",
  alternates: { canonical: "/services" },
};

export default ServicesPage;
