import Link from "next/link";
import ProductImage from "./ProductImage";
import { buttonClasses } from "./ui/Button";

export default function BrandStory({ image }: { image: string | null }) {
  return (
    <section className="px-6 md:px-16 lg:px-28 max-w-[1440px] mx-auto w-full">
      <div data-reveal className="grid grid-cols-1 md:grid-cols-2 gap-1.5 rounded-[28px] bg-sand p-1.5">
        <div className="group relative aspect-[4/5] md:aspect-auto md:min-h-[460px] rounded-[22px] overflow-hidden bg-sand-deep">
          {image && (
            <ProductImage
              src={image}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top transition-[scale] duration-[1600ms] ease-[var(--ease-butter)] group-hover:scale-[1.04]"
            />
          )}
        </div>
        <div className="flex flex-col justify-center p-5 py-9 md:p-12">
          <p className="self-start rounded-xl bg-white px-3 py-1.5 text-xs font-medium text-ink mb-6">Our story</p>
          <h2 className="font-display font-normal text-3xl md:text-[2.75rem] leading-[1.08] tracking-[-0.015em]">
            Made by local designers, <span className="text-ink/50">chosen for her.</span>
          </h2>
          <p className="text-base text-gray-600 leading-relaxed mt-5 max-w-md">
            Every piece at Label We is hand-picked from independent makers — modern silhouettes and
            everyday staples you&apos;ll wear for years.
          </p>
          <Link href="/shop" className={buttonClasses({ size: "lg", className: "press self-start mt-8" })}>
            Discover the collection
          </Link>
        </div>
      </div>
    </section>
  );
}
