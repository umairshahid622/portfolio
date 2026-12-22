import { useRef, type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LetterRevealHeading, {
  type AccentColor,
  type LetterRevealHeadingHandle,
} from "./LetterRevealHeading";
import type { NavbarHandle } from "./Navbar";

gsap.registerPlugin(useGSAP);

export interface HomeProps {
  navbarRef: RefObject<NavbarHandle | null>;
  accentColor?: AccentColor;
}

export default function Home({ navbarRef, accentColor = "purple" }: HomeProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageHeadingWrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<LetterRevealHeadingHandle>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headingHandle = headingRef.current;
        const stageWrap = stageHeadingWrapRef.current;
        const navbarHandle = navbarRef.current;
        const navBrand = navbarHandle?.getBrandElement();
        if (!headingHandle || !stageWrap || !navbarHandle || !navBrand) return;

        const headingEl = headingHandle.getElement();
        if (!headingEl) return;

        // Compute exact sub-pixel delta & typographic scale from the inner text spans
        // so the gliding heading lands bit-for-bit over the Navbar brand with zero shift
        const getTargetTransform = () => {
          const fromTextEl =
            headingEl.querySelector<HTMLElement>('[data-reveal-text="true"]') ??
            headingEl;
          const toTextEl =
            navBrand.querySelector<HTMLElement>('[data-brand-text="true"]') ??
            navBrand;

          const wrapRect = stageWrap.getBoundingClientRect();
          const fromRect = fromTextEl.getBoundingClientRect();
          const toRect = toTextEl.getBoundingClientRect();

          if (!fromRect.width || !toRect.width) {
            return { x: 0, y: 0, scale: 1 };
          }

          const fromFontSize = parseFloat(getComputedStyle(headingEl).fontSize);
          const toFontSize = parseFloat(getComputedStyle(navBrand).fontSize);
          const scale =
            fromFontSize > 0 && toFontSize > 0
              ? toFontSize / fromFontSize
              : toRect.width / fromRect.width;

          const wrapCenterX = wrapRect.left + wrapRect.width / 2;
          const wrapCenterY = wrapRect.top + wrapRect.height / 2;

          const textOffsetX =
            fromRect.left + fromRect.width / 2 - wrapCenterX;
          const textOffsetY =
            fromRect.top + fromRect.height / 2 - wrapCenterY;

          const toCenterX = toRect.left + toRect.width / 2;
          const toCenterY = toRect.top + toRect.height / 2;

          return {
            x: toCenterX - wrapCenterX - scale * textOffsetX,
            y: toCenterY - wrapCenterY - scale * textOffsetY,
            scale,
          };
        };

        // Synced Master Timeline:
        // 1. Nested LetterRevealHeading timeline (letter reveal + select sweep + left un-reveal)
        // 2. Smooth glide of "Portfolio." directly to the Navbar brand slot in App.tsx
        // 3. Flicker-free handoff + nested Navbar reveal timeline
        const master = gsap.timeline();

        master.add(headingHandle.createTimeline(), 0);

        master.to(
          stageWrap,
          {
            x: () => getTargetTransform().x,
            y: () => getTargetTransform().y,
            scale: () => getTargetTransform().scale,
            duration: 0.9,
            ease: "expo.inOut",
            force3D: false,
          },
          "+=0.05"
        );

        master.set(navBrand, { opacity: 1 });
        master.to(stageWrap, {
          opacity: 0,
          duration: 0.08,
          ease: "none",
          onComplete: () => {
            gsap.set(stageWrap, { pointerEvents: "none" });
          },
        });

        master.add(navbarHandle.createRevealTimeline(), "-=0.18");
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (stageHeadingWrapRef.current) {
          gsap.set(stageHeadingWrapRef.current, {
            opacity: 0,
            pointerEvents: "none",
          });
        }
        navbarRef.current?.revealImmediate();
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      className="h-screen w-full bg-transparent text-foreground flex items-center justify-center px-6 overflow-x-clip select-none"
    >
      <div
        ref={stageHeadingWrapRef}
        className="relative z-50 will-change-transform flex items-center justify-center"
      >
        <LetterRevealHeading
          ref={headingRef}
          text="Portfolio."
          accentColor={accentColor}
          autoPlay={false}
          className="font-display font-normal text-[clamp(3.75rem,13vw,13rem)] tracking-[0.02em] leading-none"
        />
      </div>
    </section>
  );
}
