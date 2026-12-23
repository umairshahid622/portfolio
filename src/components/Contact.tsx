import {
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from "react";
import emailjs from "@emailjs/browser";
import AppButton from "./AppButton";
import FocusBorderOverlay from "./FocusBorderOverlay";
import { ACCENT_VAR, type AccentColor } from "./LetterRevealHeading";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_APP_EMAILJS_SERVICE_ID || "";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID || "";
const EMAILJS_PUBLIC_KEY =
  import.meta.env.VITE_APP_EMAILJS_PUBLIC_ID ||
  import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY ||
  "";

interface ContactChannel {
  id: "email" | "whatsapp";
  label: string;
  value: string;
  href: string;
  external?: boolean;
  accent: AccentColor;
}

const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    id: "email",
    label: "Email",
    value: "shahidumair622@gmail.com",
    href: "mailto:shahidumair622@gmail.com",
    accent: "pink",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    value: "+92 321 5215701",
    href: "https://wa.me/923215215701",
    external: true,
    accent: "green",
  },
];

const HEADING_LINES: readonly (readonly { text: string; accent?: boolean }[])[] =
  [
    [{ text: "Let's" }, { text: "Get" }],
    [{ text: "In" }, { text: "Touch.", accent: true }],
  ];

interface BurstPhoneParticle {
  id: number;
  accent: AccentColor;
  angleDeg: number;
  distance: number;
  spin: number;
  size: number;
  delay: number;
}

// 15 telephone SVG icons across all 5 palette colors (3 each: orange, purple, green, blue, pink)
const BURST_PHONES: readonly BurstPhoneParticle[] = [
  { id: 0, accent: "pink", angleDeg: -145, distance: 270, spin: -38, size: 28, delay: 0 },
  { id: 1, accent: "orange", angleDeg: -110, distance: 295, spin: 32, size: 24, delay: 0.02 },
  { id: 2, accent: "blue", angleDeg: -72, distance: 265, spin: -26, size: 26, delay: 0.01 },
  { id: 3, accent: "green", angleDeg: -38, distance: 290, spin: 44, size: 30, delay: 0.03 },
  { id: 4, accent: "purple", angleDeg: -8, distance: 255, spin: -30, size: 25, delay: 0.015 },
  { id: 5, accent: "orange", angleDeg: 22, distance: 285, spin: 36, size: 27, delay: 0.025 },
  { id: 6, accent: "pink", angleDeg: 52, distance: 260, spin: -42, size: 23, delay: 0.01 },
  { id: 7, accent: "blue", angleDeg: 86, distance: 280, spin: 28, size: 29, delay: 0.03 },
  { id: 8, accent: "green", angleDeg: 118, distance: 275, spin: -34, size: 25, delay: 0.02 },
  { id: 9, accent: "purple", angleDeg: 150, distance: 295, spin: 40, size: 28, delay: 0.01 },
  { id: 10, accent: "blue", angleDeg: 176, distance: 250, spin: -24, size: 22, delay: 0.035 },
  { id: 11, accent: "orange", angleDeg: -168, distance: 245, spin: 30, size: 22, delay: 0.02 },
  { id: 12, accent: "green", angleDeg: -128, distance: 225, spin: -46, size: 21, delay: 0.04 },
  { id: 13, accent: "purple", angleDeg: -52, distance: 230, spin: 26, size: 22, delay: 0.035 },
  { id: 14, accent: "pink", angleDeg: 134, distance: 235, spin: -32, size: 24, delay: 0.025 },
];

function BurstTelephoneIcon({ size }: { size: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
    </svg>
  );
}

interface FormState {
  fullName: string;
  email: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

function ChannelIcon({ id }: { id: ContactChannel["id"] }) {
  if (id === "email") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="w-5 h-5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m3.5 7 8.5 6 8.5-6" />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="contact-whatsapp-icon w-5 h-5"
    />
  );
}

export default function Contact() {
  const [formData, setFormData] = useState<FormState>({
    fullName: "",
    email: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<keyof FormState | null>(null);

  const validate = (): boolean => {
    const errors: FieldErrors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Please enter your name.";
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = "Name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Please enter your email address.";
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!formData.message.trim()) {
      errors.message = "Please write a message.";
    } else if (formData.message.trim().length < 5) {
      errors.message = "Message must be at least 5 characters.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name as keyof FormState]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
        throw new Error(
          "Email service configuration is missing. Please reach out directly via email or WhatsApp."
        );
      }

      const trimmedName = formData.fullName.trim();
      const trimmedEmail = formData.email.trim();
      const trimmedMessage = formData.message.trim();

      const templateParams = {
        from_name: trimmedName,
        name: trimmedName,
        fullName: trimmedName,
        user_name: trimmedName,
        from_email: trimmedEmail,
        email: trimmedEmail,
        user_email: trimmedEmail,
        reply_to: trimmedEmail,
        message: trimmedMessage,
        to_name: "Umair Shahid",
      };

      const res = await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        { publicKey: EMAILJS_PUBLIC_KEY }
      );

      if (res.status === 200 || res.text === "OK") {
        setIsSuccess(true);
        setFormData({ fullName: "", email: "", message: "" });
        setFieldErrors({});
      } else {
        throw new Error(res.text || "Failed to send message.");
      }
    } catch (err: unknown) {
      const emailJsError = err as { text?: string; message?: string };
      const rawText = emailJsError?.text || emailJsError?.message || "";

      let friendly =
        "Could not send your message right now. Please try again or reach out directly.";
      if (
        rawText.toLowerCase().includes("invalid grant") ||
        rawText.includes("Gmail_API")
      ) {
        friendly =
          "Email service temporarily needs re-authentication. Please reach out directly using Email or WhatsApp on the left.";
      } else if (rawText) {
        friendly = rawText;
      }

      setErrorMessage(friendly);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      data-contact-section
      aria-labelledby="contact-heading"
      className="relative min-h-screen w-full bg-transparent text-foreground flex items-center pt-24 pb-16 lg:py-0 overflow-hidden"
    >
      <div className="w-full max-w-7xl mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          {/* Left Column (50%): "Let's Get In Touch." + Email & WhatsApp Cards */}
          <div className="flex flex-col items-start">
            <h2
              id="contact-heading"
              aria-label="Let's Get In Touch."
              className="font-display font-normal text-5xl sm:text-6xl md:text-[4.25rem] tracking-[0.02em] leading-[1.02] text-foreground flex flex-col gap-1"
            >
              {HEADING_LINES.map((line, lineIdx) => (
                <span
                  key={lineIdx}
                  aria-hidden="true"
                  className="inline-flex flex-wrap items-baseline gap-x-[0.26em]"
                >
                  {line.map((word, wordIdx) => (
                    <span
                      key={`${word.text}-${wordIdx}`}
                      className={`inline-flex items-baseline ${
                        word.accent ? "text-pink" : "text-foreground"
                      }`}
                    >
                      {Array.from(word.text).map((char, charIdx) => (
                        <span
                          key={`${word.text}-${charIdx}`}
                          data-contact-heading-letter
                          className="inline-block will-change-transform"
                        >
                          {char}
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ))}
            </h2>

            <p
              data-contact-subtitle
              className="font-body mt-4 max-w-md text-[15px] sm:text-base font-medium leading-relaxed text-foreground/75 will-change-transform"
            >
              Have a project, role, or idea in mind? Reach out directly or send
              a message right here.
            </p>

            {/* Email & WhatsApp Direct Contact Cards */}
            <div className="mt-7 w-full max-w-lg flex flex-col gap-3.5">
              {CONTACT_CHANNELS.map((channel) => (
                <a
                  key={channel.id}
                  href={channel.href}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  data-contact-channel-card
                  style={
                    {
                      "--contact-accent": ACCENT_VAR[channel.accent],
                    } as CSSProperties
                  }
                  className="contact-channel-card group rounded-2xl border p-4 flex items-center justify-between gap-3.5 will-change-transform focus-visible:outline-none"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="contact-channel-icon w-11 h-11 rounded-xl border flex items-center justify-center shrink-0">
                      <ChannelIcon id={channel.id} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="contact-channel-eyebrow font-rubik text-[11px] font-bold uppercase tracking-[0.12em] leading-none mb-1.5">
                        {channel.label}
                      </span>
                      <span className="font-rubik text-sm sm:text-[15px] font-semibold text-foreground tracking-[-0.01em] truncate">
                        {channel.value}
                      </span>
                    </div>
                  </div>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="contact-channel-arrow w-4 h-4 shrink-0 opacity-65 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <path
                      d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Right Column (50%): Slamming Message Form Card + Full-Viewport Impact Ripple & 5-Color Telephone Burst */}
          <div className="relative w-full">
            {/* Subtle Dashed Landing Footprint Visible Before Slam Impact */}
            <div
              aria-hidden="true"
              data-contact-form-slot
              className="contact-form-slot pointer-events-none absolute inset-0 rounded-2xl border-2 border-dashed"
            />

            {/* Impact FX Layer Centered on Form Card (Shockwave Ripple + 5-Color Telephone SVG Burst) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-30"
            >
              {/* Primary Full-Viewport Shockwave Ripple */}
              <div
                data-contact-ripple-primary
                className="contact-ripple-ring absolute w-80 h-80 rounded-full border-[1.5px] will-change-transform opacity-0"
              />
              {/* Secondary Echo Ripple */}
              <div
                data-contact-ripple-echo
                className="contact-ripple-ring-echo absolute w-80 h-80 rounded-full border will-change-transform opacity-0"
              />

              {/* 5-Color Palette Telephone SVG Burst Icons */}
              {BURST_PHONES.map((phone) => (
                <span
                  key={phone.id}
                  data-contact-burst-phone
                  data-angle={phone.angleDeg}
                  data-distance={phone.distance}
                  data-spin={phone.spin}
                  data-delay={phone.delay}
                  style={
                    {
                      "--phone-color": ACCENT_VAR[phone.accent],
                    } as CSSProperties
                  }
                  className="contact-burst-phone absolute inline-flex items-center justify-center will-change-transform opacity-0"
                >
                  <BurstTelephoneIcon size={phone.size} />
                </span>
              ))}
            </div>

            <div
              data-contact-form-card
              className="contact-form-card relative z-20 w-full rounded-2xl border p-6 sm:p-7 will-change-transform"
            >
              {isSuccess ? (
                <div className="py-10 flex flex-col items-center text-center">
                  <div className="contact-success-badge w-14 h-14 rounded-2xl border flex items-center justify-center mb-4">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="w-7 h-7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-rubik text-2xl font-bold tracking-[-0.02em] text-foreground">
                    Message Sent!
                  </h3>
                  <p className="font-body mt-2 max-w-md text-sm sm:text-[15px] font-medium text-foreground/75 leading-relaxed">
                    Thanks for reaching out. Your message is in my inbox and
                    I&apos;ll get back to you soon.
                  </p>
                  <div className="mt-6">
                    <AppButton
                      variant="outline"
                      accent="ink"
                      size="md"
                      className="font-rubik"
                      onClick={() => {
                        setIsSuccess(false);
                        setErrorMessage(null);
                        setFieldErrors({});
                      }}
                    >
                      Send Another Message
                    </AppButton>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-card-border/70">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-block w-2 h-2 rounded-full bg-pink shrink-0"
                      />
                      <h3 className="font-rubik text-base sm:text-lg font-bold tracking-[-0.015em] text-foreground">
                        Send a Message
                      </h3>
                    </div>
                    <span className="font-body text-xs font-semibold text-muted">
                      Islamabad, Pakistan
                    </span>
                  </div>

                  {/* Error Banner */}
                  {errorMessage && (
                    <div
                      role="alert"
                      className="contact-alert-error rounded-xl border p-3.5 text-sm font-body"
                    >
                      <p className="font-semibold text-foreground">
                        {errorMessage}
                      </p>
                      <p className="mt-1 text-xs text-foreground/75">
                        You can also reach me directly at{" "}
                        <a
                          href="mailto:shahidumair622@gmail.com"
                          className="text-pink font-semibold underline underline-offset-2"
                        >
                          shahidumair622@gmail.com
                        </a>
                        .
                      </p>
                    </div>
                  )}

                  {/* Name Field */}
                  <div>
                    <label
                      htmlFor="contact-fullName"
                      className="block font-rubik text-xs font-semibold tracking-tight text-foreground/85 mb-1.5"
                    >
                      Full Name <span className="text-pink">*</span>
                    </label>
                    <div className="relative rounded-xl">
                      <input
                        id="contact-fullName"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("fullName")}
                        onBlur={() =>
                          setFocusedField((prev) =>
                            prev === "fullName" ? null : prev
                          )
                        }
                        disabled={isSubmitting}
                        placeholder="Your name"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        className="contact-field relative z-10 w-full rounded-xl border px-3.5 py-2.5 font-body text-sm font-medium"
                      />
                      <FocusBorderOverlay
                        active={focusedField === "fullName"}
                        radius={12}
                        strokeWidth={1.75}
                        colorVar={
                          fieldErrors.fullName
                            ? "var(--color-orange)"
                            : "var(--color-pink)"
                        }
                      />
                    </div>
                    {fieldErrors.fullName && (
                      <p className="mt-1 font-body text-xs font-semibold text-orange">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-rubik text-xs font-semibold tracking-tight text-foreground/85 mb-1.5"
                    >
                      Email Address <span className="text-pink">*</span>
                    </label>
                    <div className="relative rounded-xl">
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() =>
                          setFocusedField((prev) =>
                            prev === "email" ? null : prev
                          )
                        }
                        disabled={isSubmitting}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        className="contact-field relative z-10 w-full rounded-xl border px-3.5 py-2.5 font-body text-sm font-medium"
                      />
                      <FocusBorderOverlay
                        active={focusedField === "email"}
                        radius={12}
                        strokeWidth={1.75}
                        colorVar={
                          fieldErrors.email
                            ? "var(--color-orange)"
                            : "var(--color-pink)"
                        }
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="mt-1 font-body text-xs font-semibold text-orange">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  {/* Message Field */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-rubik text-xs font-semibold tracking-tight text-foreground/85 mb-1.5"
                    >
                      Message <span className="text-pink">*</span>
                    </label>
                    <div className="relative rounded-xl">
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={4}
                        required
                        value={formData.message}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("message")}
                        onBlur={() =>
                          setFocusedField((prev) =>
                            prev === "message" ? null : prev
                          )
                        }
                        disabled={isSubmitting}
                        placeholder="Tell me about your project, role, or idea..."
                        aria-invalid={Boolean(fieldErrors.message)}
                        className="contact-field relative z-10 block w-full rounded-xl border px-3.5 py-2.5 font-body text-sm font-medium resize-none"
                      />
                      <FocusBorderOverlay
                        active={focusedField === "message"}
                        radius={12}
                        strokeWidth={1.75}
                        colorVar={
                          fieldErrors.message
                            ? "var(--color-orange)"
                            : "var(--color-pink)"
                        }
                      />
                    </div>
                    {fieldErrors.message && (
                      <p className="mt-1 font-body text-xs font-semibold text-orange">
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Action */}
                  <div className="pt-1 flex items-center justify-end">
                    <AppButton
                      type="submit"
                      variant="primary"
                      accent="ink"
                      size="md"
                      disabled={isSubmitting}
                      className="font-rubik w-full sm:w-auto"
                    >
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </AppButton>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
