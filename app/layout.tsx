import type { Metadata } from "next";
import localFont from "next/font/local";
import { Tenor_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import { CustomerProvider } from "./context/CustomerContext";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";
import MobileTabBar from "./components/MobileTabBar";
import { SITE_URL } from "@/lib/site";

// Only the weights the site actually uses (regular → bold). Every weight listed here
// is preloaded on every page, so add one only when a design needs it; the other
// Nohemi files (including Light, used by the hidden TextHighlight) are still in
// app/fonts/nohemi.
const nohemi = localFont({
  src: [
    { path: "./fonts/nohemi/Nohemi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/nohemi/Nohemi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/nohemi/Nohemi-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/nohemi/Nohemi-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-nohemi",
});

// Logo wordmark only (Navbar and Footer).
const tenorSans = Tenor_Sans({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-tenor",
});

export const metadata: Metadata = {
  // Lets pages give canonical and social-image URLs as plain paths.
  metadataBase: new URL(SITE_URL),
  title: "Label We – Kurtis, kurti sets and western wear for women",
  description:
    "Shop kurtis, kurti sets and western wear picked from independent designers. Free shipping over ₹2,000 and 14-day returns.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${nohemi.variable} ${tenorSans.variable}`}
    >
      <body className="min-h-full bg-white text-ink antialiased">
        <CustomerProvider>
          <CartProvider>
            {/* Scroll reveals start hidden and are shown by script; without script, show everything. */}
            <noscript>
              <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
            </noscript>
            {children}
            <MobileTabBar />
            <CartDrawer />
            <Toast />
          </CartProvider>
        </CustomerProvider>
      </body>
    </html>
  );
}
