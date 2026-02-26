import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiGPT-Next 配置面板",
  description: "小米音箱接入 Google Gemini Live API 配置工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-950 text-gray-100 min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
