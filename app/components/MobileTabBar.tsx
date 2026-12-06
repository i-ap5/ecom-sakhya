"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "../context/CartContext";

const ICONS = {
  home: "M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75",
  shop: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
  bag: "M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z",
  account: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
};

function Icon({ path }: { path: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

const ITEM = "press relative flex-1 h-14 flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer";
const tone = (active: boolean) => (active ? "text-ink" : "text-gray-500");

// The icon sits in a small tile that fills in for the current tab.
function Tab({ icon, label, active, badge }: { icon: string; label: string; active: boolean; badge?: number }) {
  return (
    <>
      <span className={`relative w-12 h-7 rounded-xl flex items-center justify-center transition-colors duration-500 ease-[var(--ease-butter)] ${active ? "bg-ink text-white" : ""}`}>
        <Icon path={icon} />
        {!!badge && (
          <span
            key={badge}
            className="absolute -top-1.5 right-0 bg-wine text-white text-[10px] font-semibold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center ring-2 ring-white animate-[badge-pop_450ms_var(--ease-butter)]"
          >
            {badge}
          </span>
        )}
      </span>
      {label}
    </>
  );
}

// Phones only: a bar docked to the bottom of the screen with the four places a
// shopper goes, as in a native app.
export default function MobileTabBar() {
  const pathname = usePathname();
  const { cartCount, isCartOpen, setCartOpen } = useCart();

  // Checkout has its own pay button at the bottom of the screen.
  if (pathname.startsWith("/checkout")) return null;

  const onShop = pathname.startsWith("/shop") || pathname.startsWith("/products");
  const onAccount = pathname.startsWith("/account");

  return (
    <>
      {/* Keeps the end of the page clear of the bar */}
      <div aria-hidden="true" className="h-20 md:hidden" />
      <nav
        aria-label="Quick links"
        className="md:hidden fixed z-40 inset-x-0 bottom-0 bg-white/95 backdrop-blur-xl border-t border-ink/[0.08] px-2 pt-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] flex items-stretch"
      >
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={`${ITEM} ${tone(pathname === "/")}`}>
          <Tab icon={ICONS.home} label="Home" active={pathname === "/"} />
        </Link>
        <Link href="/shop" aria-current={onShop ? "page" : undefined} className={`${ITEM} ${tone(onShop)}`}>
          <Tab icon={ICONS.shop} label="Shop" active={onShop} />
        </Link>
        <button
          onClick={() => setCartOpen(true)}
          aria-label={`Bag, ${cartCount} items`}
          className={`${ITEM} ${tone(isCartOpen)}`}
        >
          <Tab icon={ICONS.bag} label="Bag" active={isCartOpen} badge={cartCount} />
        </button>
        <Link href="/account" aria-current={onAccount ? "page" : undefined} className={`${ITEM} ${tone(onAccount)}`}>
          <Tab icon={ICONS.account} label="Account" active={onAccount} />
        </Link>
      </nav>
    </>
  );
}
