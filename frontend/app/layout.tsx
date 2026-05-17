import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MedView MVP",
  description: "NRRD-first medical imaging viewer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
