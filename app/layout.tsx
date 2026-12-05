import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import { ClerkProvider } from "@clerk/nextjs";
import { clerkAppearance } from "@/lib/clerkAppearance";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://christi-plus.vercel.app"),
  title: "Christi+",
  description: "A Galaxy Glam streaming app built by Christi Hansen Moore | Beautiful You Web Studio",
  openGraph: {
    title: "Christi+",
    description: "A Galaxy Glam streaming app built by Christi Hansen Moore",
    url: "https://christi-plus.vercel.app",
    siteName: "Christi+",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider appearance={clerkAppearance} afterSignOutUrl="/">
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-glam-space text-white`}
      >
        <Header />
        {children}
      </body>
    </html>
    </ClerkProvider>
  );
}
