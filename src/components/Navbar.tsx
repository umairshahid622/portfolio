import { useState, type RefObject } from "react";
import TextSpiralWrap from "./TextSpiralWrap";
import AppButton from "./AppButton";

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

export interface NavbarProps {
  brandRef: RefObject<HTMLAnchorElement | null>;
  activeHref?: string | null;
  onSelectLink?: (href: string | null) => void;
}

export default function Navbar({
  brandRef,
  activeHref: controlledActiveHref,
  onSelectLink,
}: NavbarProps) {
  const [internalActiveHref, setInternalActiveHref] = useState<string | null>(null);
  const activeHref =
    controlledActiveHref !== undefined ? controlledActiveHref : internalActiveHref;

  const handleSelect = (href: string | null) => {
    if (controlledActiveHref === undefined) {
      setInternalActiveHref(href);
    }
    onSelectLink?.(href);
  };

  return (
    <header className="site-navbar fixed top-0 left-0 right-0 z-40 w-full bg-background/90 backdrop-blur-sm">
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
                className={
                  char === "."
                    ? "inline-block text-pink"
                    : "inline-block"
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

      {/* Hairline Bottom Rule that sweeps across on reveal */}
      <div
        aria-hidden="true"
        className="nav-divider h-px w-full origin-left scale-x-0"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-foreground) 14%, transparent)",
        }}
      />
    </header>
  );
}
