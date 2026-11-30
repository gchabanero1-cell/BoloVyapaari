import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BoloVyapaari — Voice-First Billing & Khata",
  description: "Voice-first billing and khata assistant for Indian Kirana stores.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}