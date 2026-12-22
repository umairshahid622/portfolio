import React, { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { cn } from "../utils/cn";

export type ButtonVariant = "primary" | "outline" | "ghost" | "icon";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonAccent =
  | "ink"
  | "orange"
  | "purple"
  | "green"
  | "blue"
  | "pink";
export type IconPosition = "left" | "right";

const ACCENT_VARS: Record<ButtonAccent, string> = {
  ink: "var(--color-foreground)",
  orange: "var(--color-orange)",
  purple: "var(--color-purple)",
  green: "var(--color-green)",
  blue: "var(--color-blue)",
  pink: "var(--color-pink)",
};

export interface AppButtonProps {
  children?: ReactNode;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  type?: "button" | "submit" | "reset";
  className?: string;
  variant?: ButtonVariant;
  accent?: ButtonAccent;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: IconPosition;
  animateIcon?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  download?: boolean | string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
  onMouseEnter?: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseDown?: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseUp?: (event: React.MouseEvent<HTMLElement>) => void;
  tabIndex?: number;
  style?: CSSProperties;
}

const EXPAND_DURATION = 0.55;
const COLLAPSE_DURATION = 0.4;
const LABEL_DURATION = 0.22;
const LABEL_DELAY = 0.12;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const variantStyles: Record<ButtonVariant, string> = {
  primary: "app-btn-primary",
  outline: "app-btn-outline",
  ghost: "app-btn-ghost",
  icon: "app-btn-icon",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-1.5 text-xs sm:text-sm font-medium tracking-tight gap-1.5",
  md: "px-6 py-2.5 text-sm font-semibold tracking-tight gap-2",
  lg: "px-7 md:px-9 py-3.5 text-sm sm:text-base font-semibold tracking-tight gap-2.5",
};

export function AppButton({
  children,
  onClick,
  type = "button",
  className,
  variant = "primary",
  accent = "ink",
  size = "md",
  icon,
  iconPosition = "right",
  animateIcon = true,
  href,
  target,
  rel,
  download,
  disabled = false,
  onMouseEnter,
  onMouseLeave,
  onMouseDown,
  onMouseUp,
  style,
  ...rest
}: AppButtonProps) {
  const ref = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const restingColor = useRef("");

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled) return;
    onClick?.(event);
  };

  const handleEnter = (event: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || disabled || prefersReducedMotion()) return;

    if (variant === "icon") {
      if (iconRef.current && animateIcon) {
        gsap.to(iconRef.current, {
          rotation: 30,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      onMouseEnter?.(event);
      return;
    }

    const fill = fillRef.current;
    const label = labelRef.current;
    if (!fill || !label) return;

    gsap.set(label, { clearProps: "color" });
    restingColor.current = getComputedStyle(label).color;

    const rect = el.getBoundingClientRect();

    gsap.set(fill, {
      width: Math.hypot(rect.width, rect.height) * 2,
      height: Math.hypot(rect.width, rect.height) * 2,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      xPercent: -50,
      yPercent: -50,
      scale: 0,
    });

    gsap.to(fill, {
      scale: 1,
      duration: EXPAND_DURATION,
      ease: "power2.out",
      overwrite: true,
    });

    const targetColor = getComputedStyle(el)
      .getPropertyValue("--btn-hover-text")
      .trim();

    if (targetColor) {
      gsap.to(label, {
        color: targetColor,
        duration: LABEL_DURATION,
        delay: LABEL_DELAY,
        ease: "power2.out",
        overwrite: true,
      });
    }

    if (iconRef.current && animateIcon) {
      gsap.to(iconRef.current, {
        x: iconPosition === "right" ? 3 : -2,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    onMouseEnter?.(event);
  };

  const handleLeave = (event: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el || disabled || prefersReducedMotion()) return;

    if (variant === "icon") {
      if (iconRef.current && animateIcon) {
        gsap.to(iconRef.current, {
          rotation: 0,
          duration: 0.25,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      onMouseLeave?.(event);
      return;
    }

    const fill = fillRef.current;
    const label = labelRef.current;
    if (!fill || !label) return;

    const rect = el.getBoundingClientRect();

    gsap.set(fill, {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });

    gsap.to(fill, {
      scale: 0,
      duration: COLLAPSE_DURATION,
      ease: "power2.inOut",
      overwrite: true,
    });

    gsap.to(label, {
      color: restingColor.current,
      duration: LABEL_DURATION,
      ease: "power2.out",
      overwrite: true,
      onComplete: () => {
        gsap.set(label, { clearProps: "color" });
      },
    });

    if (iconRef.current && animateIcon) {
      gsap.to(iconRef.current, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    onMouseLeave?.(event);
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled || !ref.current) return;
    if (variant !== "icon") {
      gsap.to(ref.current, {
        scale: 0.97,
        duration: 0.12,
        ease: "power2.out",
      });
    }
    onMouseDown?.(event);
  };

  const handleMouseUp = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled || !ref.current) return;
    if (variant !== "icon") {
      gsap.to(ref.current, {
        scale: 1,
        duration: 0.2,
        ease: "back.out(2)",
      });
    }
    onMouseUp?.(event);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    if (disabled || !ref.current) return;
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      handleEnter({
        clientX: touch.clientX,
        clientY: touch.clientY,
      } as React.MouseEvent<HTMLElement>);
    }
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (disabled || !ref.current) return;
    if (event.changedTouches.length > 0) {
      const touch = event.changedTouches[0];
      handleLeave({
        clientX: touch.clientX,
        clientY: touch.clientY,
      } as React.MouseEvent<HTMLElement>);
    }
  };

  const renderedIcon = icon ? (
    <span
      ref={iconRef}
      className="inline-flex items-center justify-center shrink-0 pointer-events-none select-none"
    >
      {icon}
    </span>
  ) : null;

  const combinedClasses = cn(
    "app-btn relative inline-flex items-center justify-center overflow-hidden rounded-full ring-1 ring-[var(--btn-ring)]",
    "select-none duration-200 outline-none focus-visible:ring-2 focus-visible:ring-pink focus-visible:ring-offset-2",
    variant === "icon" ? "w-10 h-10 p-0" : sizeStyles[size],
    variantStyles[variant],
    disabled
      ? "cursor-not-allowed opacity-45 pointer-events-none"
      : "cursor-pointer",
    className
  );

  const accentStyle = {
    "--btn-accent": ACCENT_VARS[accent],
    ...style,
  } as CSSProperties;

  const innerContent = (
    <>
      {variant !== "icon" && (
        <span
          ref={fillRef}
          aria-hidden="true"
          className="app-btn-fill pointer-events-none absolute top-0 left-0 rounded-full will-change-transform"
        />
      )}
      <span
        ref={labelRef}
        className={cn(
          "relative z-10 inline-flex items-center justify-center pointer-events-none",
          variant === "icon" ? "w-full h-full" : "gap-1.5"
        )}
      >
        {iconPosition === "left" && renderedIcon}
        {children && <span>{children}</span>}
        {iconPosition === "right" && renderedIcon}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={ref}
        href={href}
        target={target}
        rel={target === "_blank" && !rel ? "noopener noreferrer" : rel}
        download={download}
        style={accentStyle}
        className={combinedClasses}
        onClick={handleClick}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      style={accentStyle}
      className={combinedClasses}
      onClick={handleClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {innerContent}
    </button>
  );
}

export default AppButton;
