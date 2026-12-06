import Link from "next/link";
import ProductImage from "./ProductImage";
import { buttonClasses } from "./ui/Button";
import type { HeroCard } from "@/lib/medusa/home";

const ARROW = (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
  </svg>
);

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;
const CARD = "hero-card group relative overflow-hidden rounded-[28px]";
const IMAGE = "object-cover object-top transition-[scale] duration-[1400ms] ease-[var(--ease-butter)]";
// Darker than plain glass-dark: the product photos are shot on light backdrops.
const LABEL = "glass-dark bg-[rgb(28_24_21/0.58)] absolute rounded-xl px-3.5 py-2 text-sm md:text-base font-medium text-white capitalize";

// The cut-outs in the cards are white boxes laid over a corner, with a small curved
// piece on each side so the photo's edge sweeps round them. Everything is drawn with
// one 28px radius, so the corners match at every screen size. The card corner under a
// cut-out is left square: rounding it there leaves a faint arc showing through the white.
// The white boxes also carry a 1px white ring: on high-density phones their edges land
// on fractional pixels, and without it a faint seam of photo shows round them.
const CUTOUT_RING = "shadow-[0_0_0_1px_#fff]";
const WHITE_CORNER ={ bl: "100% 0", br: "0 0", tl: "100% 100%", tr: "0 100%" };

function Curve({ white, className }: { white: keyof typeof WHITE_CORNER; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute w-7 h-7 pointer-events-none ${className}`}
      style={{ background: `radial-gradient(circle at ${WHITE_CORNER[white]}, transparent 27.5px, #fff 28px)` }}
    />
  );
}

export default function Hero({
  image,
  label,
  href,
  cards,
}: {
  image: string | null;
  // Name and link of the collection the big card promotes.
  label: string;
  href: string;
  cards: HeroCard[];
}) {
  const [middle, right] = cards;
  const year = `'${String(new Date().getFullYear()).slice(2)}`;
  const categoryHref = (card?: HeroCard) => card?.href ?? (card ? `/shop?category=${card.id}` : "/shop");

  return (
    <section className="px-6 md:px-16 lg:px-28 pt-8 md:pt-12 max-w-[1440px] mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 md:gap-10 mb-7 md:mb-9">
        <h1
          aria-label="Bring Out Your Best"
          className="font-display font-normal text-[2.75rem] md:text-6xl lg:text-7xl leading-[1.04] tracking-[-0.015em] text-ink"
        >
          {/* Each half rises out of its own clipped row; the padding keeps descenders visible. */}
          {[
            { text: "Bring Out", tone: "" },
            { text: "Your Best", tone: "text-ink/50" },
          ].map((part, i) => (
            <span key={part.text} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] mr-[0.24em] last:mr-0">
              <span className={`hero-word ${part.tone}`} style={delay(i * 120)}>
                {part.text}
              </span>
            </span>
          ))}
        </h1>

        <div className="hero-fade md:max-w-[19rem] md:pb-2" style={delay(380)}>
          <p className="text-base text-gray-600 leading-relaxed">
            Kurtis, kurti sets and western wear, picked from independent designers.
          </p>
          <Link href="/shop" className="link-sweep inline-block mt-3 text-sm font-medium text-ink">
            Browse everything
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[5fr_6fr] gap-3">
        {/* Big card: the featured collection, with the button sitting in a cut-out corner */}
        <div className={`${CARD} rounded-bl-none h-[340px] md:h-[560px] ${image ? "bg-sand-deep" : "bg-ink-deep"}`}>
          <Link href={href} aria-label={`Shop ${label}`} className="absolute inset-0">
            {/* The photo is taller than the card so its slow downward drift never uncovers the top edge */}
            {image && (
              <div className="hero-drift absolute inset-x-0 -top-[10%] h-[110%]">
                <ProductImage
                  src={image}
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className={`${IMAGE} group-hover:scale-[1.04]`}
                />
              </div>
            )}
            <p className={`${LABEL} top-4 left-4 md:top-5 md:left-5`}>{label}</p>
          </Link>

          <div className={`absolute bottom-0 left-0 z-10 bg-white rounded-tr-[28px] pt-3 pr-3 ${CUTOUT_RING}`}>
            <Curve white="bl" className="bottom-full left-0" />
            <Curve white="bl" className="bottom-0 left-full" />
            <Link href={href} className={buttonClasses({ size: "lg", className: "press group/cta" })}>
              Shop now
              <span className="transition-transform duration-500 ease-[var(--ease-butter)] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5">
                {ARROW}
              </span>
            </Link>
          </div>
        </div>

        {/* Two category cards sharing a tab cut out of their top corners */}
        <div className="relative grid grid-cols-2 md:grid-cols-[3.5fr_2.5fr] gap-3">
          {[
            { card: middle, sizes: "(min-width: 768px) 32vw, 50vw", wait: 140 },
            { card: right, sizes: "(min-width: 768px) 23vw, 50vw", wait: 260 },
          ].map(({ card, sizes, wait }, i) => (
            <Link
              key={i}
              href={categoryHref(card)}
              className={`${CARD} ${i === 0 ? "rounded-tr-none" : "rounded-tl-none"} h-[260px] md:h-[560px] bg-sand-deep`}
              style={delay(wait)}
            >
              {card?.thumbnail && (
                <ProductImage src={card.thumbnail} alt="" fill sizes={sizes} className={`${IMAGE} group-hover:scale-[1.05]`} />
              )}
              <p className={`${LABEL} bottom-4 left-4 md:bottom-5 md:left-5 max-w-[calc(100%-2rem)] truncate`}>
                {card?.name ?? "Shop"}
              </p>

              {i === 0 ? (
                <span aria-hidden="true" className={`absolute top-0 right-0 w-[70px] md:w-[104px] h-11 md:h-14 bg-white rounded-bl-[28px] ${CUTOUT_RING}`}>
                  <Curve white="tr" className="top-0 right-full" />
                  <Curve white="tr" className="top-full right-0" />
                </span>
              ) : (
                <span aria-hidden="true" className={`absolute top-0 left-0 w-[70px] md:w-[104px] h-11 md:h-14 bg-white rounded-br-[28px] ${CUTOUT_RING}`}>
                  <Curve white="tl" className="top-0 left-full" />
                  <Curve white="tl" className="top-full left-0" />
                </span>
              )}
            </Link>
          ))}

          {/* Sits in the tab, centred on the gap between the two cards */}
          <p
            className="hero-fade absolute top-0 h-11 md:h-14 -translate-x-1/2 left-1/2 md:left-[calc(3.5/6*(100%-0.75rem)+0.375rem)] flex items-center whitespace-nowrap text-xs md:text-sm font-medium text-ink pointer-events-none"
            style={delay(650)}
          >
            Collection {year}
          </p>
        </div>
      </div>
    </section>
  );
}
