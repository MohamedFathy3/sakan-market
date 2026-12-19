import type { Metadata } from "next";
import { PrivacyPage } from "@/features/content/views/privacy-page";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description: "إزاي بنتعامل مع بياناتك، وإيه السياسات اللي بتحددها كل وحدة قبل الحجز.",
  alternates: { canonical: "/privacy" },
};

export default PrivacyPage;
