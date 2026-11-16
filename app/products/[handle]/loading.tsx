import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

// Shown only while a product page that isn't cached yet is being rendered.
export default function ProductLoading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 px-6 md:px-16 lg:px-28 py-10 max-w-[1440px] mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-10 md:gap-16 animate-pulse">
          <div className="aspect-[3/4] rounded-md bg-[#f3f1ed]" />
          <div className="space-y-4 pt-4">
            <div className="h-8 w-2/3 bg-[#f3f1ed] rounded" />
            <div className="h-6 w-1/4 bg-[#f3f1ed] rounded" />
            <div className="h-11 w-full bg-[#f3f1ed] rounded-full mt-10" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
