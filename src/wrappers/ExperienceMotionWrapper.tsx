import type { ReactNode } from "react";
import SectionTimeline from "../components/SectionTimeline";
import {
  applyExperienceReducedMotion,
  createExperienceTimeline,
} from "../timelines/experienceTimeline";

export interface ExperienceMotionWrapperProps {
  children: ReactNode;
}

/**
 * Isolated motion wrapper for Experience:
 * - Mounts Experience's standalone GSAP timeline (createExperienceTimeline).
 */
export default function ExperienceMotionWrapper({
  children,
}: ExperienceMotionWrapperProps) {
  return (
    <SectionTimeline
      timeline={createExperienceTimeline}
      onReducedMotion={applyExperienceReducedMotion}
    >
      {children}
    </SectionTimeline>
  );
}
