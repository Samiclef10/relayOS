import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RelayOS | Workflow Intelligence",
  description: "Know when your business workflows fail. Understand why. Fix them before they cost you.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
