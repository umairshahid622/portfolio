import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import gsap from "gsap";
import TextSpiralWrap from "./TextSpiralWrap";
import AppButton from "./AppButton";
import {
  HandDrawnArrowMenuButton,
  MobileNavPanel,
} from "./MobileNavMenu";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

interface NavLinkItem {
  label: string;
  href: string;
  strokeColor: string;
}

const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "About", href: "#about", strokeColor: "var(--color-orange)" },
  { label: "Skills", href: "#skills", strokeColor: "var(--color-green)" },
  { label: "Experience", href: "#experience", strokeColor: "var(--color-blue)" },
  { label: "Projects", href: "#projects", strokeColor: "var(--color-purple)" },
  { label: "Contact", href: "#contact", strokeColor: "var(--color-pink)" },
];

const TRACKED_SECTION_IDS = [
  "home",
  "about",
  "skills",
  "experience",
  "projects",
  "contact",
] as const;

/**
 * Resolves a section's true document-flow container (using GSAP's .pin-spacer
 * wrapper when the section is pinned by ScrollTrigger so active tracking and
 * jump targets stay exact even while fixed/pinned).
 */
function getSectionFlowElement(id: string): HTMLElement | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const parent = el.parentElement;
  if (parent && parent.classList.contains("pin-spacer")) {
    return parent;
  }
  return el;
}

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
  const scrollTweenRef = useRef<gsap.core.Tween | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const [internalActiveHref, setInternalActiveHref] = useState<string | null>(
    null
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activeHref =
    controlledActiveHref !== undefined
      ? controlledActiveHref
      : internalActiveHref;

  const updateActive = (href: string | null) => {
    if (controlledActiveHref === undefined) {
      setInternalActiveHref((prev) => (prev === href ? prev : href));
    }
    onSelectLink?.(href);
  };

  // Cancel programmatic scroll immediately if user manually wheels or touches
  useEffect(() => {
    const cancelAutoScroll = () => {
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
      }
      isProgrammaticScrollRef.current = false;
    };

    window.addEventListener("wheel", cancelAutoScroll, { passive: true });
    window.addEventListener("touchstart", cancelAutoScroll, { passive: true });
    return () => {
      cancelAutoScroll();
      window.removeEventListener("wheel", cancelAutoScroll);
      window.removeEventListener("touchstart", cancelAutoScroll);
    };
  }, []);

  // Pin-spacer-aware smooth jump when clicking brand or any navbar link
  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string | null
  ) => {
    const targetId = href ? href.replace(/^#/, "") : "home";
    const flowEl = getSectionFlowElement(targetId);
    if (!flowEl) {
      updateActive(href);
      return;
    }

    event.preventDefault();
    updateActive(href);

    if (scrollTweenRef.current) {
      scrollTweenRef.current.kill();
      scrollTweenRef.current = null;
    }

    const targetTop =
      targetId === "home"
        ? 0
        : Math.max(
            0,
            Math.round(flowEl.getBoundingClientRect().top + window.scrollY)
          );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      isProgrammaticScrollRef.current = false;
      window.scrollTo({ top: targetTop, behavior: "instant" });
    } else {
      isProgrammaticScrollRef.current = true;
      const proxy = { y: window.scrollY };
      scrollTweenRef.current = gsap.to(proxy, {
        y: targetTop,
        duration: 0.85,
        ease: "power3.inOut",
        onUpdate: () => {
          window.scrollTo({ top: proxy.y, behavior: "instant" });
        },
        onComplete: () => {
          scrollTweenRef.current = null;
          isProgrammaticScrollRef.current = false;
        },
      });
    }

    if (href) {
      window.history.replaceState(null, "", href);
    } else {
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  // Pin-spacer-aware scroll-spy so the active spiral tracks scroll position live
  useEffect(() => {
    let rafId = 0;

    const detectActiveSection = () => {
      rafId = 0;
      if (isProgrammaticScrollRef.current) return;

      const scrollY = window.scrollY;
      const probeY = scrollY + window.innerHeight * 0.35;

      let matchedId: string | null = null;

      for (let i = TRACKED_SECTION_IDS.length - 1; i >= 0; i--) {
        const id = TRACKED_SECTION_IDS[i];
        const flowEl = getSectionFlowElement(id);
        if (!flowEl) continue;

        const rect = flowEl.getBoundingClientRect();
        const top = rect.top + scrollY;
        const bottom = top + rect.height;

        // #about is pulled flush against #home's exit (-100vh), so wait until
        // the viewport actually reaches #about's top edge before flipping active
        const startProbe = id === "about" ? scrollY + 8 : probeY;
        if (startProbe >= top && probeY < bottom) {
          matchedId = id;
          break;
        }
      }

      // Handle scrolling all the way to the very bottom of the page
      if (
        !matchedId &&
        scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 4
      ) {
        matchedId = "contact";
      }

      const nextHref =
        matchedId && matchedId !== "home" ? `#${matchedId}` : null;

      if (controlledActiveHref === undefined) {
        setInternalActiveHref((prev) => (prev === nextHref ? prev : nextHref));
      }
      onSelectLink?.(nextHref);
    };

    const scheduleDetect = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(detectActiveSection);
      }
    };

    window.addEventListener("scroll", scheduleDetect, { passive: true });
    window.addEventListener("resize", scheduleDetect, { passive: true });
    // Sync initial state once ScrollTrigger pin-spacers have mounted
    const initTimer = window.setTimeout(scheduleDetect, 120);

    return () => {
      window.removeEventListener("scroll", scheduleDetect);
      window.removeEventListener("resize", scheduleDetect);
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [controlledActiveHref, onSelectLink]);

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
    <>
      <header
        ref={headerRef}
        className={`site-navbar fixed top-0 left-0 right-0 ${
          isMobileMenuOpen ? "z-[60]" : "z-40"
        } w-full bg-transparent`}
      >
        <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between gap-6">
          {/* Left Brand Target Slot — where the hero "Portfolio." lands */}
          <a
            ref={brandRef}
            href="#home"
            onClick={(e) => {
              setIsMobileMenuOpen(false);
              handleNavClick(e, null);
            }}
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

          {/* Navigation Links + Resume Action (Desktop) & Hand-Drawn Arrow Hamburger (Mobile) */}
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
                      onClick={(e) => handleNavClick(e, item.href)}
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

            <div className="nav-reveal-item opacity-0 hidden md:block">
              <AppButton
                href="/Resume.pdf"
                target="_blank"
                variant="primary"
                size="sm"
              >
                Resume
              </AppButton>
            </div>

            {/* Mobile Hand-Drawn SVG Arrows Menu Trigger */}
            <div className="nav-reveal-item opacity-0 md:hidden">
              <HandDrawnArrowMenuButton
                isOpen={isMobileMenuOpen}
                onToggle={() => setIsMobileMenuOpen((prev) => !prev)}
              />
            </div>
          </nav>
        </div>
      </header>

      <MobileNavPanel
        isOpen={isMobileMenuOpen}
        links={NAV_LINKS}
        activeHref={activeHref}
        onClose={() => setIsMobileMenuOpen(false)}
        onSelectLink={handleNavClick}
      />
    </>
  );
});

export default Navbar;
