import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import TextSpiralWrap from "./TextSpiralWrap";
import AppButton from "./AppButton";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

interface NavLinkItem {
  label: string;
  href: string;
  strokeColor: string;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "About", href: "#about", strokeColor: "var(--color-orange)" },
  { label: "Projects", href: "#projects", strokeColor: "var(--color-purple)" },
  { label: "Skills", href: "#skills", strokeColor: "var(--color-green)" },
  { label: "Experience", href: "#experience", strokeColor: "var(--color-blue)" },
  { label: "Contact", href: "#contact", strokeColor: "var(--color-pink)" },
];

export interface NavbarHandle {
  getBrandElement: () => HTMLAnchorElement | null;
  createRevealTimeline: () => gsap.core.Timeline;
  revealImmediate: () => void;
}

export interface NavbarProps {
  brandAccentColor?: AccentColor;
  activeHref?: string | null;
  onSelectLink?: (href: string | null) => void;
}

const Navbar = forwardRef<NavbarHandle, NavbarProps>(function Navbar(
  {
    brandAccentColor = "pink",
    activeHref: controlledActiveHref,
    onSelectLink,
  },
  ref
) {
  const headerRef = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const [internalActiveHref, setInternalActiveHref] = useState<string | null>(
    null
  );
  const activeHref =
    controlledActiveHref !== undefined
      ? controlledActiveHref
      : internalActiveHref;

  const handleSelect = (href: string | null) => {
    if (controlledActiveHref === undefined) {
      setInternalActiveHref(href);
    }
    onSelectLink?.(href);
  };

  useImperativeHandle(ref, () => ({
    getBrandElement: () => brandRef.current,
    createRevealTimeline: () => {
      const tl = gsap.timeline();
      const header = headerRef.current;
      if (!header) return tl;

      const items = header.querySelectorAll(".nav-reveal-item");
      tl.fromTo(
        items,
        { y: -14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "expo.out",
          clearProps: "transform",
        }
      );

      return tl;
    },
    revealImmediate: () => {
      const header = headerRef.current;
      if (!header) return;
      if (brandRef.current) {
        gsap.set(brandRef.current, { opacity: 1 });
      }
      gsap.set(header.querySelectorAll(".nav-reveal-item"), {
        opacity: 1,
        y: 0,
      });
    },
  }));

  return (
    <header
      ref={headerRef}
      className="site-navbar fixed top-0 left-0 right-0 z-40 w-full bg-transparent"
    >
      <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-6">
        {/* Left Brand Target Slot — where the hero "Portfolio." lands */}
        <a
          ref={brandRef}
          href="#home"
          onClick={() => handleSelect(null)}
          aria-label="Portfolio."
          className="nav-brand opacity-0 font-display font-normal text-2xl sm:text-3xl tracking-[0.02em] leading-none text-foreground inline-flex items-baseline pt-[0.14em] select-none shrink-0"
          style={{ fontKerning: "none" }}
        >
          <span
            data-brand-text="true"
            aria-hidden="true"
            className="inline-flex items-baseline"
          >
            {Array.from("Portfolio.").map((char, i) => (
              <span
                key={i}
                className="inline-block"
                style={
                  char === "."
                    ? { color: ACCENT_VAR[brandAccentColor] }
                    : undefined
                }
              >
                {char}
              </span>
            ))}
          </span>
        </a>

        {/* Navigation Links + Resume Action */}
        <nav
          aria-label="Primary navigation"
          className="font-rubik flex items-center gap-5 sm:gap-8"
        >
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <li key={item.href} className="nav-reveal-item opacity-0">
                  <a
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => handleSelect(item.href)}
                    className="text-sm font-medium tracking-tight text-foreground py-1 inline-flex items-center"
                  >
                    <TextSpiralWrap
                      active={isActive}
                      strokeColor={item.strokeColor}
                      strokeWidth={1.8}
                    >
                      {item.label}
                    </TextSpiralWrap>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="nav-reveal-item opacity-0">
            <AppButton
              href="/Resume.pdf"
              target="_blank"
              variant="primary"
              size="sm"
            >
              Resume
            </AppButton>
          </div>
        </nav>
      </div>
    </header>
  );
});

export default Navbar;
