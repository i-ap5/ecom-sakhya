"use client";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ShopError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
        <p className="text-lg font-medium">We couldn&apos;t load the shop</p>
        <p className="text-sm text-gray-500">Please try again in a moment.</p>
        <button onClick={reset} className="text-sm underline underline-offset-4 cursor-pointer hover:text-black">
          Try again
        </button>
      </main>
      <Footer />
    </div>
  );
}
