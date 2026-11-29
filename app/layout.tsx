import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Duality",
  description: "Pusat rilis gim 3D karya kami",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-black text-white antialiased">{children}</body>
    </html>
  );
}
