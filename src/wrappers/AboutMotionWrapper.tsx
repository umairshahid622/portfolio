import type { ReactNode } from "react";
import SectionTimeline from "../components/SectionTimeline";
import {
  applyAboutReducedMotion,
  createAboutTimeline,
} from "../timelines/aboutTimeline";

export interface AboutMotionWrapperProps {
  children: ReactNode;
}

/**
 * Isolated motion wrapper for About:
 * - Overlaps flush against Home's exit pin (motion-safe:-mt-[100vh]) with zero gap.
 * - Mounts About's standalone GSAP timeline (createAboutTimeline).
 */
export default function AboutMotionWrapper({
  children,
}: AboutMotionWrapperProps) {
  return (
    <SectionTimeline
      className="relative z-10 motion-safe:-mt-[100vh]"
      timeline={createAboutTimeline}
      onReducedMotion={applyAboutReducedMotion}
    >
      {children}
    </SectionTimeline>
  );
}
