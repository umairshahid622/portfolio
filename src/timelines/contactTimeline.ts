import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone GSAP entrance timeline for the Contact section.
 *
 * Choreography:
 * - Keeps the section unpinned so visitors can immediately interact with the
 *   direct cards and form without fighting scroll lock.
 * - Staggers "Let's Get In Touch." letter-by-letter as #contact enters view,
 *   lifts the subtitle, springs the Email & WhatsApp cards in from the left,
 *   and smoothly elevates the message form card on the right.
 */
export function createContactTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-contact-section]");
  if (!section) return;

  const headingLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-contact-heading-letter]")
  );
  const subtitle = scopeEl.querySelector<HTMLElement>(
    "[data-contact-subtitle]"
  );
  const channelCards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-contact-channel-card]")
  );
  const formCard = scopeEl.querySelector<HTMLElement>(
    "[data-contact-form-card]"
  );

  if (headingLetters.length > 0) {
    gsap.set(headingLetters, { opacity: 0, y: 34, rotation: 3 });
  }
  if (subtitle) {
    gsap.set(subtitle, { opacity: 0, y: 16 });
  }
  if (channelCards.length > 0) {
    gsap.set(channelCards, { opacity: 0, x: -28 });
  }
  if (formCard) {
    gsap.set(formCard, { opacity: 0, y: 36, scale: 0.97 });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "contact-entrance-timeline",
      trigger: section,
      start: "top 72%",
      toggleActions: "play none none reverse",
      invalidateOnRefresh: true,
    },
  });

  if (headingLetters.length > 0) {
    tl.to(
      headingLetters,
      {
        opacity: 1,
        y: 0,
        rotation: 0,
        duration: 0.56,
        stagger: 0.024,
        ease: "expo.out",
      },
      0
    );
  }

  if (subtitle) {
    tl.to(
      subtitle,
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power3.out",
      },
      0.22
    );
  }

  if (channelCards.length > 0) {
    tl.to(
      channelCards,
      {
        opacity: 1,
        x: 0,
        duration: 0.56,
        stagger: 0.1,
        ease: "back.out(1.4)",
        clearProps: "transform",
      },
      0.28
    );
  }

  if (formCard) {
    tl.to(
      formCard,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.65,
        ease: "back.out(1.25)",
        clearProps: "transform",
      },
      0.24
    );
  }

  return {
    timeline: tl,
  };
}

/**
 * Fallback for prefers-reduced-motion: displays all Contact elements immediately.
 */
export function applyContactReducedMotion(scopeEl: HTMLElement): void {
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-contact-heading-letter], [data-contact-subtitle], [data-contact-channel-card], [data-contact-form-card]"
    ),
    { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 }
  );
}
