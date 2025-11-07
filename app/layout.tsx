import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Karmic Canteen App",
  description: "Optimize meal selection and reduce food waste",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
