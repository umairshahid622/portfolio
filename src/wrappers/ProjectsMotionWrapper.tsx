import type { ReactNode } from "react";
import SectionTimeline from "../components/SectionTimeline";
import {
  applyProjectsReducedMotion,
  createProjectsTimeline,
} from "../timelines/projectsTimeline";

export interface ProjectsMotionWrapperProps {
  children: ReactNode;
}

/**
 * Isolated motion wrapper for Projects:
 * - Mounts Projects' standalone hybrid scrub + snap GSAP timeline (createProjectsTimeline).
 */
export default function ProjectsMotionWrapper({
  children,
}: ProjectsMotionWrapperProps) {
  return (
    <SectionTimeline
      timeline={createProjectsTimeline}
      onReducedMotion={applyProjectsReducedMotion}
    >
      {children}
    </SectionTimeline>
  );
}
