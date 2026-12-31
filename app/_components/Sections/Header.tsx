"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import NavIcon from "../UI/Nav/NavIcon";
import { useCart } from "../Cart/CartContext";

// Scrolls to a section and stays on it while content above is still loading in and pushing it
// down. Stops once the page has settled, or as soon as the visitor scrolls themselves.
function scrollToAndHold(hash: string) {
  const align = () => document.querySelector(hash)?.scrollIntoView({ behavior: "instant" });
  const stopEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  let settleTimer: ReturnType<typeof setTimeout>;

  const observer = new ResizeObserver(() => {
    align();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(stop, 2000);
  });
  function stop() {
    observer.disconnect();
    clearTimeout(settleTimer);
    clearTimeout(maxTimer);
    stopEvents.forEach((e) => window.removeEventListener(e, stop));
  }

  const maxTimer = setTimeout(stop, 8000);
  stopEvents.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  observer.observe(document.body);
  return stop;
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [onHero, setOnHero] = useState(pathname === "/");
  const router = useRouter();

  const { count, toggleCart } = useCart();

  // Section to scroll to once the home page opens, set when a link is clicked on another page.
  const pendingHash = useRef<string | null>(null);

  useEffect(() => {
    const hash = pendingHash.current;
    pendingHash.current = null;
    if (pathname !== "/" || !hash) return;
    return scrollToAndHold(hash);
  }, [pathname]);

  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => setOnHero(entry.isIntersecting),
      { threshold: 0.065 },
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, [pathname]);

  const conditionalScrollTo = (hash: string) => {
    if (pathname === "/") {
      if (hash === "") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      pendingHash.current = hash || null;
      router.push("/" + hash);
    }
  };

  // Only the home page has the hero. onHero can be left over from it after navigating away
  // (other pages have no #home to watch), so check the page too.
  const isLight = pathname === "/" && onHero;

  return (
    <header className={`fixed text-xl top-0 left-0 right-0 z-900 px-6 `}>
      {!isLight && (
        <div className="absolute inset-0 w-full h-full  bg-background z-0 pointer-events-none transition-all duration-500" />
      )}
      <div className="relative mx-auto py-4 z-10">
        <div className="flex items-center justify-between">
          {/* Logo with crossfade */}
          <button
            className={`relative cursor-crosshair nav-underline transition-colors duration-500 ${isLight ? "invisible" : "text-foreground"}`}
            onClick={() => {
              conditionalScrollTo("");
              setIsMenuOpen(false);
            }}
          >
            <span
              className={`tracking-wide title font-light text-foreground left-0 top-0 transition-all duration-500 ${
                isLight
                  ? "opacity-0 pointer-events-none"
                  : "opacity-100 pointer-events-auto"
              }`}
            >
              Anna Maia Zaitseva
            </span>
            <span
              className={`tracking-wide title font-light text-card invisible absolute left-0 top-0 transition-all duration-500 ${
                isLight
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              Anna Maia Zaitseva
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-8 ">
            <button
              className={`relative title text-lg nav-underline transition-colors duration-500 ${isLight ? "text-card" : "text-foreground"}`}
            >
              <Link
                href="/work"
                className="cursor-crosshair"
                onClick={(e) => {
                  if (pathname.startsWith('/work')) {
                    e.preventDefault();
                    router.replace('/work');
                  }
                }}
              >
                <span
                  className={`text-foreground  transition-all duration-500 ${
                    isLight
                      ? "opacity-0 pointer-events-none"
                      : "opacity-100 pointer-events-auto"
                  }`}
                >
                  Work
                </span>
                <span
                  className={`text-card  absolute left-0 top-0 transition-all duration-500 ${
                    isLight
                      ? "opacity-100 pointer-events-auto"
                      : "opacity-0 pointer-events-none"
                  }`}
                >
                  Work
                </span>
              </Link>
            </button>
            <button
              className={`relative title text-lg cursor-crosshair nav-underline transition-colors duration-500 ${isLight ? "text-card" : "text-foreground"}`}
            >
              <Link href="/about" className="cursor-crosshair">
                <span
                  className={`text-foreground  transition-all duration-500 ${
                    isLight
                      ? "opacity-0 pointer-events-none"
                      : "opacity-100 pointer-events-auto"
                  }`}
                >
                  About
                </span>
                <span
                  className={`text-card  absolute left-0 top-0 transition-all duration-500 ${
                    isLight
                      ? "opacity-100 pointer-events-auto"
                      : "opacity-0 pointer-events-none"
                  }`}
                >
                  About
                </span>
              </Link>
            </button>
            <button
              className={`relative title text-lg cursor-crosshair nav-underline transition-colors duration-500 ${isLight ? "text-card" : "text-foreground"}`}
              onClick={() => conditionalScrollTo("#contact")}
            >
              <span
                className={`text-foreground  transition-all duration-500 ${
                  isLight
                    ? "opacity-0 pointer-events-none"
                    : "opacity-100 pointer-events-auto"
                }`}
              >
                Contact
              </span>
              <span
                className={`text-card  absolute left-0 top-0 transition-all duration-500 ${
                  isLight
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                Contact
              </span>
            </button>
            <button
              className={`relative title text-lg cursor-crosshair nav-underline transition-colors duration-500 ${isLight ? "text-card" : "text-foreground"}`}
              onClick={toggleCart}
            >
              <span
                className={`text-foreground  transition-all duration-500 ${
                  isLight
                    ? "opacity-0 pointer-events-none"
                    : "opacity-100 pointer-events-auto"
                }`}
              >
                Cart
                {count > 0 && (
                  <span className="text-foreground/60"> [{count}]</span>
                )}
              </span>
              <span
                className={`text-card  absolute left-0 top-0 transition-all duration-500 ${
                  isLight
                    ? "opacity-100 pointer-events-auto"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                Cart
                {count > 0 && <span className="text-card/60"> [{count}]</span>}
              </span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden cursor-crosshair -mr-4.75 -mt-4 -mb-3.75"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <NavIcon
              color={isLight ? "background" : "foreground"}
              open={isMenuOpen}
              hoverColor={isLight ? "background" : "foreground"}
            />
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className={`md:hidden flex flex-col gap-4 text-lg pt-4 `}>
            <Link
              onClick={() => setIsMenuOpen(false)}
              className={`title pop-up cursor-crosshair opacity-0 text-left transition-colors ${
                isLight ? "text-card " : "text-foreground "
              }`}
              href="/work"
            >
                Work
            </Link>
            <Link
              onClick={() => setIsMenuOpen(false)}
              className={`title pop-up-2  opacity-0 text-left transition-colors cursor-crosshair ${
                isLight ? "text-card " : "text-foreground "
              }`}
              href="/about"
            >
                About
            </Link>
            <button
              className={`title text-lg pop-up-3 opacity-0 text-left transition-colors cursor-crosshair ${
                isLight ? "text-card " : "text-foreground "
              }`}
              onClick={() => {
                conditionalScrollTo("#contact");
                setIsMenuOpen(false);
              }}
  
            >
              Contact
            </button>
            <button
              className={`title text-lg pop-up-4 opacity-0 text-left transition-colors cursor-crosshair ${
                isLight ? "text-card " : "text-foreground "
              }`}
              onClick={() => {
                toggleCart();
                setIsMenuOpen(false);
              }}
            >
              Cart
              {count > 0 && (
                <span
                  className={`${isLight ? "text-card " : "text-foreground "}`}
                >
                  {" "}
                  [{count}]
                </span>
              )}
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
