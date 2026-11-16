import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Shown when arriving at the shop from another page, while the list is fetched.
export default function ShopLoading() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 px-6 md:px-16 lg:px-28 pt-10 md:pt-14 pb-16 md:pb-24 max-w-[1440px] mx-auto w-full animate-pulse">
        <div className="h-10 w-48 bg-[#f3f1ed] rounded mb-6" />
        <div className="flex gap-2 pb-6 mb-8 border-b border-gray-100">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-9 w-24 rounded-full bg-[#f3f1ed]" />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-5 gap-y-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[3/4] rounded-md bg-[#f3f1ed]" />
              <div className="h-4 w-3/4 bg-[#f3f1ed] rounded mt-3" />
              <div className="h-4 w-1/3 bg-[#f3f1ed] rounded mt-2" />
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
