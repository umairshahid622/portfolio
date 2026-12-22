import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type SectionTimelineResult =
  | gsap.core.Timeline
  | { timeline?: gsap.core.Timeline | null; cleanup?: () => void }
  | void;

export type SectionTimelineBuilder = (
  scopeEl: HTMLElement
) => SectionTimelineResult;

export interface SectionTimelineHandle {
  getTimeline: () => gsap.core.Timeline | null;
  getContainer: () => HTMLDivElement | null;
}

export interface SectionTimelineProps {
  timeline: SectionTimelineBuilder;
  onReducedMotion?: (scopeEl: HTMLElement) => void;
  className?: string;
  children: ReactNode;
}

const SectionTimeline = forwardRef<SectionTimelineHandle, SectionTimelineProps>(
  function SectionTimeline(
    { timeline, onReducedMotion, className = "", children },
    ref
  ) {
    const scopeRef = useRef<HTMLDivElement>(null);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);

    useImperativeHandle(ref, () => ({
      getTimeline: () => timelineRef.current,
      getContainer: () => scopeRef.current,
    }));

    useGSAP(
      () => {
        const scopeEl = scopeRef.current;
        if (!scopeEl) return;

        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const built = timeline(scopeEl);
          const isObjectResult =
            built !== null &&
            typeof built === "object" &&
            !("tweenTo" in built);

          timelineRef.current = isObjectResult
            ? (built.timeline ?? null)
            : ((built as gsap.core.Timeline | undefined) ?? null);

          const cleanup = isObjectResult ? built.cleanup : undefined;

          return () => {
            cleanup?.();
            timelineRef.current = null;
          };
        });

        mm.add("(prefers-reduced-motion: reduce)", () => {
          timelineRef.current = null;
          onReducedMotion?.(scopeEl);
        });

        return () => mm.revert();
      },
      { scope: scopeRef }
    );

    return (
      <div ref={scopeRef} className={`w-full ${className}`}>
        {children}
      </div>
    );
  }
);

export default SectionTimeline;
