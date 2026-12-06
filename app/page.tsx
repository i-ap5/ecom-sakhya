import type { Metadata } from "next";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TrustBar from "./components/TrustBar";
import ShopByCategory from "./components/ShopByCategory";
import NewCollections from "./components/NewCollections";
import CampaignBanner from "./components/CampaignBanner";
import TrendingNow from "./components/TrendingNow";
import BrandStory from "./components/BrandStory";
import Newsletter from "./components/Newsletter";
import Footer from "./components/Footer";
import ScrollReveal from "./components/ScrollReveal";
import { getHomeData } from "@/lib/medusa/home";

// Built on the server and cached; refreshed in the background at most once a minute.
export const revalidate = 60;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const home = await getHomeData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Spacing lives here (not on sections) so gaps stay even when a section renders nothing */}
      <main className="flex-1 flex flex-col gap-16 md:gap-24 pb-16 md:pb-24">
        <div>
          <Hero {...home.hero} />
          <TrustBar />
        </div>
        <ShopByCategory tiles={home.categoryTiles} />
        {/* TextHighlight hidden for now — kept in app/components/TextHighlight.tsx to re-enable later */}
        <NewCollections products={home.newArrivals} />
        {/* FeaturedProduct hidden — duplicated the first New Arrivals item; kept in app/components/FeaturedProduct.tsx */}
        {home.campaign && <CampaignBanner {...home.campaign} />}
        <TrendingNow products={home.trending.products} viewAllHref={home.trending.href} />
        <BrandStory image={home.brandStoryImage} />
        <Newsletter />
      </main>
      <Footer />
      <ScrollReveal />
    </div>
  );
}
