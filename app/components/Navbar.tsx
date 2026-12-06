"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { HttpTypes } from "@medusajs/types";
import { useCart } from "../context/CartContext";
import AnnouncementBar from "./AnnouncementBar";
import NavSearch from "./NavSearch";
import { listCategories, listCollections } from "@/lib/medusa/products";

const ICON_BUTTON =
  "press relative w-10 h-10 rounded-[14px] flex items-center justify-center text-gray-700 hover:text-ink hover:bg-ink/[0.06] cursor-pointer";

const SEARCH_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
  </svg>
);
const ACCOUNT_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);
const BAG_ICON = (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
  </svg>
);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Search lives in the bar itself. On phones the bar turns into the field while
  // `phoneSearch` is on; `searchActive` is true while either field is in use.
  const [phoneSearch, setPhoneSearch] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  const [searchFocus, setSearchFocus] = useState(0);
  // The wide "Shop" panel that drops out of the bar on large screens.
  const [megaOpen, setMegaOpen] = useState(false);
  const [categories, setCategories] = useState<HttpTypes.StoreProductCategory[]>([]);
  const [collections, setCollections] = useState<HttpTypes.StoreCollection[]>([]);
  // The bar tucks away while scrolling down and returns on the first scroll up.
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lastY = useRef(0);
  const { cartCount, setCartOpen } = useCart();

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch((error) => console.error("Failed to load nav categories", error));
    listCollections()
      .then(setCollections)
      .catch((error) => console.error("Failed to load nav collections", error));
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY.current;
      setScrolled(y > 24);
      // Ignore tiny movements so the bar doesn't flicker.
      if (y < 120) setHidden(false);
      else if (delta > 6) setHidden(true);
      else if (delta < -6) setHidden(false);
      lastY.current = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const menus = [
    {
      key: "categories" as const,
      label: "Categories",
      items: categories.map((cat) => ({ id: cat.id, label: cat.name, href: `/shop?category=${cat.id}` })),
    },
    {
      key: "collections" as const,
      label: "Collections",
      items: collections.map((c) => ({ id: c.id, label: c.title.trim(), href: `/shop?collection=${c.id}` })),
    },
  ].filter((menu) => menu.items.length > 0);

  const searchSuggestions = categories.slice(0, 6).map((c) => c.name);

  // Keep the bar in place while one of its menus is open.
  const tucked = hidden && !menuOpen && !megaOpen && !searchActive && !phoneSearch;

  // The page behind the full-screen menu must not scroll.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  // "/" or Cmd/Ctrl+K opens search from anywhere, unless the shopper is typing in a field.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const shortcut = (e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey));
      if (!shortcut) return;
      e.preventDefault();
      setMegaOpen(false);
      if (window.matchMedia("(min-width: 768px)").matches) setSearchFocus((n) => n + 1);
      else setPhoneSearch(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [megaOpen]);

  // Columns of the "Shop" panel: a small label over a list of big links.
  const megaColumns = [
    ...menus.map((menu) => ({ label: menu.label, items: menu.items })),
    {
      label: "Explore",
      items: [
        { id: "new", label: "New arrivals", href: "/shop?sort=newest" },
        { id: "all", label: "Shop all", href: "/shop" },
        { id: "account", label: "My account", href: "/account" },
      ],
    },
  ];

  const TOP_LINK = "h-10 px-3.5 rounded-[14px] flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer";

  return (
    <>
      <AnnouncementBar />
      <header
        onMouseLeave={() => setMegaOpen(false)}
        className={`sticky top-0 z-50 w-full transition-[translate] duration-700 ease-[var(--ease-butter)] ${tucked ? "-translate-y-full" : ""}`}
      >
        {/* One frosted bar across the whole width. The blur sits on this layer, not on
            the header, so the panels that drop out of the bar can blur the page too
            (a blurred parent would stop that). */}
        <div
          aria-hidden="true"
          className={`glass absolute inset-0 -z-10 border-x-0 border-t-0 transition-[box-shadow,background-color] duration-500 ${megaOpen || menuOpen || phoneSearch ? "bg-white" : "bg-white/90"} ${scrolled && !megaOpen ? "shadow-[0_12px_32px_-18px_rgb(0_0_0/0.28)]" : ""}`}
        />
        <nav
          aria-label="Main"
          className="relative max-w-[1440px] mx-auto px-6 md:px-16 lg:px-28 h-16 md:h-[72px] grid grid-cols-[1fr_auto_1fr] md:grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_minmax(0,28rem)_1fr] items-center gap-4 md:gap-6"
        >
          {/* Menu button, logo and top links. On phones this wrapper dissolves so the
              button and the logo take the first two grid columns (logo centred). */}
          <div className="contents md:flex md:items-center md:gap-3 lg:gap-5">
            <button
              className={`${ICON_BUTTON} lg:hidden -ml-2 justify-self-start`}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {/* Two lines that cross into an X */}
              <span aria-hidden="true" className="relative block w-5 h-3">
                <span className={`absolute left-0 w-5 h-[1.5px] bg-current rounded-full transition-all duration-500 ease-[var(--ease-butter)] ${menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 w-5 h-[1.5px] bg-current rounded-full transition-all duration-500 ease-[var(--ease-butter)] ${menuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "top-full -translate-y-full"}`} />
              </span>
            </button>
            <Link
              href="/"
              className="text-base md:text-lg font-logo font-bold tracking-[0.3em] uppercase text-ink whitespace-nowrap hover:opacity-70 transition-opacity duration-300"
            >
              LABEL WE
            </Link>
            <div className="hidden lg:flex items-center whitespace-nowrap">
              <button
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen(!megaOpen)}
                aria-expanded={megaOpen}
                className={`${TOP_LINK} ${megaOpen ? "bg-ink/[0.07] text-ink" : "text-ink hover:bg-ink/[0.06]"}`}
              >
                Shop
                <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true" className={`transition-transform duration-500 ease-[var(--ease-butter)] ${megaOpen ? "rotate-180" : ""}`}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              <Link
                href="/shop?sort=newest"
                onMouseEnter={() => setMegaOpen(false)}
                className={`${TOP_LINK} text-gray-500 hover:text-ink hover:bg-ink/[0.06]`}
              >
                New arrivals
              </Link>
            </div>
          </div>

          {/* Search: the field itself, with results dropping out underneath */}
          <NavSearch
            mode="inline"
            suggestions={searchSuggestions}
            focusSignal={searchFocus}
            onActiveChange={(active) => {
              setSearchActive(active);
              if (active) setMegaOpen(false);
            }}
          />

          {/* Actions */}
          <div className="col-start-3 justify-self-end flex items-center gap-1 -mr-2 md:mr-0" onMouseEnter={() => setMegaOpen(false)}>
            <button
              onClick={() => {
                setMenuOpen(false);
                setPhoneSearch(true);
              }}
              className={`${ICON_BUTTON} md:hidden`}
              aria-label="Search"
            >
              {SEARCH_ICON}
            </button>
            <Link href="/account" className={`${ICON_BUTTON} hidden md:flex`} aria-label="Account">
              {ACCOUNT_ICON}
            </Link>
            {/* On phones the bag and account live in the bottom tab bar */}
            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open bag, ${cartCount} items`}
              className="press hidden md:flex ml-1.5 h-10 pl-3 pr-3.5 rounded-[14px] bg-ink text-white items-center gap-2 text-sm font-medium hover:bg-ink/85 cursor-pointer"
            >
              {BAG_ICON}
              Bag
              {/* Re-keyed on every change so the count pops each time something is added. */}
              <span
                key={cartCount}
                className="min-w-5 h-5 px-1 rounded-md bg-white/15 text-xs tabular-nums flex items-center justify-center animate-[badge-pop_450ms_var(--ease-butter)]"
              >
                {cartCount}
              </span>
            </button>
          </div>

          {/* Phones: the bar becomes the search field */}
          {phoneSearch && <NavSearch mode="bar" suggestions={searchSuggestions} onClose={() => setPhoneSearch(false)} />}
        </nav>

        {/* Small-screen menu: fills the screen under the bar, big links under small labels */}
        {menuOpen && (
          <div className="lg:hidden absolute top-full inset-x-0 h-[calc(100dvh-4rem)] md:h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain bg-white border-t border-ink/[0.07] animate-[backdrop-in_250ms_ease-out]">
            <div className="px-6 md:px-16 pt-7 pb-40 flex flex-col gap-8">
              {megaColumns.map((column, i) => (
                <div key={column.label} className="hero-fade" style={{ "--d": `${60 + i * 70}ms` } as React.CSSProperties}>
                  <p className="text-sm text-gray-500 mb-2">{column.label}</p>
                  <ul className="flex flex-col">
                    {column.items.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="press flex items-center justify-between py-2 text-[1.7rem] font-medium leading-tight tracking-[-0.015em] text-ink capitalize"
                        >
                          {item.label}
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-ink/30">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* "Shop" panel: the full width of the bar, big links under small labels */}
        {megaOpen && (
          <div className="bg-white border-b border-ink/[0.07] hidden lg:block absolute top-full inset-x-0 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)] animate-[backdrop-in_250ms_ease-out]">
            <div className="max-w-[1440px] mx-auto px-28 pt-9 pb-12 grid grid-cols-4 gap-10">
              {megaColumns.map((column, i) => (
                <div key={column.label} className="hero-fade" style={{ "--d": `${i * 60}ms` } as React.CSSProperties}>
                  <p className="text-sm text-gray-500 mb-3">{column.label}</p>
                  {/* Hovering one link fades its neighbours back */}
                  <ul className="group/list flex flex-col">
                    {column.items.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => setMegaOpen(false)}
                          className="block py-1 text-2xl font-medium leading-tight tracking-[-0.015em] text-ink capitalize transition-[color,translate] duration-500 ease-[var(--ease-butter)] group-hover/list:text-ink/35 hover:text-ink! hover:translate-x-1"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Dims the page under the open panel; a click anywhere on it closes the panel */}
      {megaOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMegaOpen(false)}
          className="hidden lg:block fixed inset-0 z-40 bg-ink/20 animate-[backdrop-in_300ms_ease-out]"
        />
      )}

    </>
  );
}
