import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import LetterRevealHeading, {
  type LetterRevealHeadingHandle,
} from "./LetterRevealHeading";
import Navbar from "./Navbar";

gsap.registerPlugin(useGSAP);

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageHeadingWrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<LetterRevealHeadingHandle>(null);
  const navBrandRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const headingHandle = headingRef.current;
        const stageWrap = stageHeadingWrapRef.current;
        const navBrand = navBrandRef.current;
        if (!headingHandle || !stageWrap || !navBrand) return;

        const headingEl = headingHandle.getElement();
        if (!headingEl) return;

        // Compute exact pixel delta & scale from centered display heading to left Navbar brand slot
        const getTargetTransform = () => {
          const fromRect = headingEl.getBoundingClientRect();
          const toRect = navBrand.getBoundingClientRect();
          if (!fromRect.width || !toRect.width) {
            return { x: 0, y: 0, scale: 1 };
          }

          const scale = toRect.width / fromRect.width;
          const fromCenterX = fromRect.left + fromRect.width / 2;
          const fromCenterY = fromRect.top + fromRect.height / 2;
          const toCenterX = toRect.left + toRect.width / 2;
          const toCenterY = toRect.top + toRect.height / 2;

          return {
            x: toCenterX - fromCenterX,
            y: toCenterY - fromCenterY,
            scale,
          };
        };

        // Synced Master Timeline in Home:
        // 1. Nested LetterRevealHeading timeline (letter reveal + pink select + left un-reveal)
        // 2. Smooth glide of "Portfolio." directly to the left Navbar brand slot
        // 3. Seamless handoff + staggered Navbar reveal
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
            onComplete: () => {
              // Handoff to the real responsive Navbar brand link once landed
              gsap.set(navBrand, { opacity: 1 });
              gsap.set(stageWrap, { opacity: 0, pointerEvents: "none" });
            },
          },
          "+=0.05"
        );

        // Reveal Navbar divider & links right as "Portfolio." docks on the left
        master.to(
          ".nav-divider",
          {
            scaleX: 1,
            duration: 0.65,
            ease: "expo.out",
          },
          "-=0.18"
        );

        master.fromTo(
          ".nav-reveal-item",
          { y: -14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: "expo.out",
            clearProps: "transform",
          },
          "<+=0.06"
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (stageHeadingWrapRef.current) {
          gsap.set(stageHeadingWrapRef.current, {
            opacity: 0,
            pointerEvents: "none",
          });
        }
        gsap.set(".nav-brand", { opacity: 1 });
        gsap.set(".nav-divider", { scaleX: 1 });
        gsap.set(".nav-reveal-item", { opacity: 1, y: 0 });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative min-h-screen w-full">
      <Navbar brandRef={navBrandRef} />

      <section
        id="home"
        className="min-h-screen w-full bg-background text-foreground flex items-center justify-center px-6 overflow-x-clip select-none"
      >
        <div
          ref={stageHeadingWrapRef}
          className="relative z-50 will-change-transform flex items-center justify-center"
        >
          <LetterRevealHeading
            ref={headingRef}
            text="Portfolio."
            accentColor="pink"
            autoPlay={false}
            className="font-display font-normal text-[clamp(3.75rem,13vw,13rem)] tracking-[0.02em] leading-none"
          />
        </div>
      </section>
    </div>
  );
}
