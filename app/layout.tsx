import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Duality",
  description: "A release hub for our 3D games",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white antialiased">{children}</body>
    </html>
  );
}
