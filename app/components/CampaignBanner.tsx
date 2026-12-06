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
      <Link
        href={href}
        data-reveal
        className="on-dark panel-wine group grid grid-cols-1 md:grid-cols-[5fr_7fr] gap-1.5 rounded-[28px] p-1.5 text-white"
      >
        <div className="flex flex-col justify-between gap-10 p-5 md:p-9">
          <p className="self-start rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs text-white/80">
            Featured collection
          </p>
          <div>
            <h2 className="font-display font-normal text-4xl md:text-5xl leading-[1.05] tracking-[-0.015em] capitalize">
              {heading}
            </h2>
            <span className="mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-white pl-5 pr-1.5 h-12 text-sm font-medium text-ink">
              Shop the collection
              <span className="w-9 h-9 rounded-xl bg-ink text-white flex items-center justify-center transition-transform duration-500 ease-[var(--ease-butter)] group-hover:rotate-45">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                </svg>
              </span>
            </span>
          </div>
        </div>
        <div className={`grid gap-1.5 ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {images.slice(0, 2).map((url) => (
            <div key={url} className={`relative ${images.length > 1 ? "aspect-[3/4]" : "aspect-[4/3]"} rounded-[22px] overflow-hidden bg-ink`}>
              <ProductImage
                src={url}
                alt=""
                fill
                sizes="(min-width: 768px) 28vw, 50vw"
                className="object-cover object-top transition-[scale] duration-[1600ms] ease-[var(--ease-butter)] group-hover:scale-[1.04]"
              />
            </div>
          ))}
        </div>
      </Link>
    </section>
  );
}
