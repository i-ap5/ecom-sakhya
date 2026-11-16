"use client";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function ProductError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
        <p className="text-lg font-medium">We couldn&apos;t load this product</p>
        <p className="text-sm text-gray-500">Please try again in a moment.</p>
        <div className="flex items-center gap-5 text-sm">
          <button onClick={reset} className="underline underline-offset-4 cursor-pointer hover:text-black">
            Try again
          </button>
          <Link href="/shop" className="underline underline-offset-4 text-gray-500 hover:text-black">
            Back to shop
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
