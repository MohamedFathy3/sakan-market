import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // عشان تفتح الموقع من موبايل أو جهاز تاني على نفس الشبكة (192.168.x.x وغيره) وقت التطوير
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
};

export default nextConfig;
