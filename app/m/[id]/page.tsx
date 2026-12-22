import type { Metadata } from "next";
import { MarketerPage } from "@/features/sales/views/marketer-page";

export const metadata: Metadata = { title: "الوحدات", robots: { index: false } };
export const dynamic = "force-dynamic";

export default MarketerPage;
