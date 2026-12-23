import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SectionTimelineResult } from "../components/SectionTimeline";

gsap.registerPlugin(ScrollTrigger);

/**
 * Standalone GSAP entrance timeline for the Contact section.
 *
 * Choreography (inspired by the crash-slam & shockwave impact reference):
 * 1. Contact form starts oversized & depth-blurred toward the viewer, then SLAMS
 *    sharply down into its dashed landing slot with tactile impact compression.
 * 2. On exact impact, a luminous pink shockwave ripple expands across the entire
 *    viewport while 15 telephone SVG icons in all 5 palette colors (orange, purple,
 *    green, blue, pink) burst radially outward from behind the form.
 * 3. As the ripple sweeps across the viewport, the left column ("Let's Get In Touch.",
 *    subtitle, and Email & WhatsApp cards) staggers crisply into place.
 */
export function createContactTimeline(
  scopeEl: HTMLElement
): SectionTimelineResult {
  const section = scopeEl.querySelector<HTMLElement>("[data-contact-section]");
  if (!section) return;

  const formCard = scopeEl.querySelector<HTMLElement>(
    "[data-contact-form-card]"
  );
  const formSlot = scopeEl.querySelector<HTMLElement>(
    "[data-contact-form-slot]"
  );
  const ripplePrimary = scopeEl.querySelector<HTMLElement>(
    "[data-contact-ripple-primary]"
  );
  const rippleEcho = scopeEl.querySelector<HTMLElement>(
    "[data-contact-ripple-echo]"
  );
  const burstPhones = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-contact-burst-phone]")
  );
  const headingLetters = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-contact-heading-letter]")
  );
  const subtitle = scopeEl.querySelector<HTMLElement>(
    "[data-contact-subtitle]"
  );
  const channelCards = Array.from(
    scopeEl.querySelectorAll<HTMLElement>("[data-contact-channel-card]")
  );

  // Initial pre-slam states
  if (formSlot) {
    gsap.set(formSlot, { opacity: 0.75 });
  }
  if (formCard) {
    gsap.set(formCard, {
      opacity: 0,
      scale: 2.15,
      y: -70,
      filter: "blur(18px)",
      transformOrigin: "center center",
    });
  }
  if (ripplePrimary) {
    gsap.set(ripplePrimary, { scale: 0.35, opacity: 0 });
  }
  if (rippleEcho) {
    gsap.set(rippleEcho, { scale: 0.35, opacity: 0 });
  }
  if (burstPhones.length > 0) {
    gsap.set(burstPhones, { x: 0, y: 0, scale: 0.2, rotation: 0, opacity: 0 });
  }
  if (headingLetters.length > 0) {
    gsap.set(headingLetters, { opacity: 0, y: 34, rotation: 3 });
  }
  if (subtitle) {
    gsap.set(subtitle, { opacity: 0, y: 18 });
  }
  if (channelCards.length > 0) {
    gsap.set(channelCards, { opacity: 0, x: -32 });
  }

  // Compute scale required so a 320px (w-80) ring comfortably sweeps past the entire viewport
  const getFullViewportRippleScale = () => {
    const diag = Math.hypot(window.innerWidth, window.innerHeight);
    return Math.max(5.5, (diag * 1.45) / 320);
  };

  const tl = gsap.timeline({
    scrollTrigger: {
      id: "contact-entrance-timeline",
      trigger: section,
      start: "top 18%",
      toggleActions: "play none none reverse",
      invalidateOnRefresh: true,
    },
  });

  // -------------------------------------------------------------------------
  // Phase 1: Contact Form Crash-Slam into Slot (0.00s -> 0.44s)
  // -------------------------------------------------------------------------
  const impactAt = 0.42;

  if (formCard) {
    tl.to(
      formCard,
      {
        opacity: 1,
        duration: 0.14,
        ease: "power2.out",
      },
      0
    );

    tl.to(
      formCard,
      {
        scale: 0.96,
        y: 6,
        filter: "blur(0px)",
        duration: impactAt,
        ease: "power4.in",
      },
      0
    );

    // Tactile impact rebound settle & strip filter for 100% crisp text
    tl.to(
      formCard,
      {
        scale: 1,
        y: 0,
        duration: 0.42,
        ease: "elastic.out(1.15, 0.52)",
        clearProps: "filter",
      },
      impactAt
    );
  }

  if (formSlot) {
    tl.to(
      formSlot,
      {
        opacity: 0,
        duration: 0.16,
        ease: "power2.out",
      },
      impactAt - 0.04
    );
  }

  // Subtle impact micro-jolt on the section wrapper right on slam contact
  tl.fromTo(
    section,
    { y: 0 },
    {
      y: 4,
      duration: 0.06,
      ease: "power2.out",
      yoyo: true,
      repeat: 1,
      clearProps: "transform",
    },
    impactAt
  );

  // -------------------------------------------------------------------------
  // Phase 2: Full-Viewport Shockwave Ripple + 5-Color Telephone SVG Burst
  // -------------------------------------------------------------------------
  if (ripplePrimary) {
    tl.fromTo(
      ripplePrimary,
      { scale: 0.45, opacity: 0.95 },
      {
        scale: getFullViewportRippleScale,
        opacity: 0,
        duration: 0.95,
        ease: "power2.out",
        immediateRender: false,
      },
      impactAt
    );
  }

  if (rippleEcho) {
    tl.fromTo(
      rippleEcho,
      { scale: 0.4, opacity: 0.65 },
      {
        scale: () => getFullViewportRippleScale() * 1.06,
        opacity: 0,
        duration: 1.08,
        ease: "power2.out",
        immediateRender: false,
      },
      impactAt + 0.09
    );
  }

  // Radial burst of 15 telephone SVG icons across all 5 palette colors
  burstPhones.forEach((phone) => {
    const angleDeg = Number(phone.dataset.angle) || 0;
    const baseDist = Number(phone.dataset.distance) || 260;
    const spin = Number(phone.dataset.spin) || 30;
    const extraDelay = Number(phone.dataset.delay) || 0;

    const rad = (angleDeg * Math.PI) / 180;
    const distScale = window.innerWidth < 768 ? 0.65 : 1.18;
    const dist = baseDist * distScale;
    const dx = Math.cos(rad) * dist;
    const dy = Math.sin(rad) * dist;

    const startT = impactAt + extraDelay;

    tl.fromTo(
      phone,
      { x: dx * 0.48, y: dy * 0.48, scale: 0.25, rotation: 0, opacity: 0 },
      {
        opacity: 1,
        scale: 1.12,
        duration: 0.14,
        ease: "back.out(2.2)",
        immediateRender: false,
      },
      startT
    );

    tl.to(
      phone,
      {
        x: dx,
        y: dy + 20,
        rotation: spin,
        scale: 0.88,
        duration: 0.8,
        ease: "power3.out",
      },
      startT
    );

    tl.to(
      phone,
      {
        opacity: 0,
        scale: 0.45,
        duration: 0.34,
        ease: "power2.in",
      },
      startT + 0.58
    );
  });

  // -------------------------------------------------------------------------
  // Phase 3: Left-Side Content Staggered Reveal (as shockwave sweeps across)
  // -------------------------------------------------------------------------
  const leftStart = impactAt + 0.24;

  if (headingLetters.length > 0) {
    tl.to(
      headingLetters,
      {
        opacity: 1,
        y: 0,
        rotation: 0,
        duration: 0.56,
        stagger: 0.026,
        ease: "expo.out",
      },
      leftStart
    );
  }

  if (subtitle) {
    tl.to(
      subtitle,
      {
        opacity: 1,
        y: 0,
        duration: 0.44,
        ease: "power3.out",
      },
      leftStart + 0.24
    );
  }

  if (channelCards.length > 0) {
    tl.to(
      channelCards,
      {
        opacity: 1,
        x: 0,
        duration: 0.54,
        stagger: 0.12,
        ease: "back.out(1.45)",
        clearProps: "transform",
      },
      leftStart + 0.34
    );
  }

  return {
    timeline: tl,
    cleanup: () => {
      if (formCard) {
        formCard.style.filter = "";
      }
    },
  };
}

/**
 * Fallback for prefers-reduced-motion: displays all Contact elements cleanly without slam/burst.
 */
export function applyContactReducedMotion(scopeEl: HTMLElement): void {
  const formCard = scopeEl.querySelector<HTMLElement>(
    "[data-contact-form-card]"
  );
  if (formCard) formCard.style.filter = "";

  gsap.set(
    scopeEl.querySelectorAll(
      "[data-contact-heading-letter], [data-contact-subtitle], [data-contact-channel-card], [data-contact-form-card]"
    ),
    { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0 }
  );
  gsap.set(
    scopeEl.querySelectorAll(
      "[data-contact-form-slot], [data-contact-ripple-primary], [data-contact-ripple-echo], [data-contact-burst-phone]"
    ),
    { opacity: 0 }
  );
}
