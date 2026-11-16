import Link from "next/link";
import ProductImage from "./ProductImage";

export default function CampaignBanner({
  images,
  href,
  heading,
}: {
  images: string[];
  href: string;
  heading: string;
}) {
  if (images.length === 0) return null;

  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <Link href={href} className="group relative block overflow-hidden rounded-md bg-[#1c1815]">
        <div className={`grid gap-0.5 ${images.length >= 3 ? "grid-cols-2 md:grid-cols-3" : images.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {images.map((url, i) => (
            <div
              key={url}
              className={`relative aspect-[3/4] md:aspect-square ${i === 2 ? "hidden md:block" : ""}`}
            >
              <ProductImage
                src={url}
                alt={heading}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-10 flex flex-col items-center text-center text-white">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight capitalize">{heading}</h2>
          <span className="mt-5 bg-white text-black text-sm font-medium px-7 py-3 rounded-full transition-colors group-hover:bg-white/90">
            Shop the collection
          </span>
        </div>
      </Link>
    </section>
  );
}
