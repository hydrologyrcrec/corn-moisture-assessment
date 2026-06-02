import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/src/components/AppShell";

export const metadata: Metadata = {
  title: "Corn MoistureIQ",
  description:
    "Moisture Assessment of Corn Kernel and Grain via Advanced Deep Learning Models",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
