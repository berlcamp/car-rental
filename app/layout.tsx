import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { NavProgress } from "@/components/ui/nav-progress";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Ozamiz Car Rental — Book a car in minutes",
    template: "%s · Ozamiz Car Rental",
  },
  description:
    "Rent a sedan, MPV, SUV, pickup or van from Ozamiz City. Pick your dates and destination, see the cars that are free, and reserve with a 50% downpayment via GCash or Maya.",
};

export const viewport: Viewport = {
  themeColor: "#071d4f",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Suspense>
          <NavProgress />
        </Suspense>
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
