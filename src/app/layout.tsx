import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gələcək Azərbaycan · Rəqəmsal Vətəndaşlıq və Rifah Simulyatoru",
  description:
    "Ədalətli sərvət bölgüsü, rəqəmsal pasport, yaşlanan ailə karakterləri və real həyat müqayisə simulyatoru.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="az"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#080F1E] text-slate-100">
        {children}
      </body>
    </html>
  );
}
