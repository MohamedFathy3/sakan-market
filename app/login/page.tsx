import type { Metadata } from "next";
import { LoginPage } from "@/features/auth/views/login-page";

export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false } };

export default LoginPage;
