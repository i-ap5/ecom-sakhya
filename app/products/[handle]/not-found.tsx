import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function ProductNotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
        <p className="text-lg font-medium">Product not found</p>
        <Link href="/shop" className="text-sm underline underline-offset-4 text-gray-500 hover:text-black">
          Back to shop
        </Link>
      </main>
      <Footer />
    </div>
  );
}
