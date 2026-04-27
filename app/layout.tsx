import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DJ Set Architect",
  description: "Generate optimized DJ set progressions with BPM, key and energy-aware transitions"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
