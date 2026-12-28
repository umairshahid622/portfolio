import type { ReactNode } from "react";
import SectionTimeline from "../components/SectionTimeline";
import {
  applyContactReducedMotion,
  createContactTimeline,
} from "../timelines/contactTimeline";

export interface ContactMotionWrapperProps {
  children: ReactNode;
}

/**
 * Isolated motion wrapper for Contact:
 * - Mounts Contact's standalone GSAP timeline (createContactTimeline).
 */
export default function ContactMotionWrapper({
  children,
}: ContactMotionWrapperProps) {
  return (
    <SectionTimeline
      timeline={createContactTimeline}
      onReducedMotion={applyContactReducedMotion}
    >
      {children}
    </SectionTimeline>
  );
}
