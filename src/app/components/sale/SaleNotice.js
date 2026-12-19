"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  Box,
  Brush2,
  Code1,
  Designtools,
  DocumentText,
  Global,
  Link21,
  PresentionChart,
  ShieldTick,
  Sms,
  Tag2,
  TickCircle,
  TrendUp,
  User,
} from "iconsax-react";
import Input from "../ui/Input";
import ButtonBlack from "../ui/ButtonBlack";
import HeadingBadge from "../ui/HeadingBadge";
import { Tooltip } from "../ui/Floating/Tooltip/Tooltip";
import {
  formatUsd,
  getAskingPriceUsd,
  parseUsdInput,
} from "../../lib/salePrice";
import { parseLinkedInUrl } from "../../lib/linkedinUrl";

const BANNER_TEXT =
  "Mues AI is for sale — product, website, domain, codebase, and the full asset package.";

const ASSETS = [
  { label: "Product", Icon: Box },
  { label: "Website", Icon: Global },
  { label: "Marketing sites", Icon: PresentionChart },
  { label: "Domain", Icon: Link21 },
  { label: "Codebase", Icon: Code1 },
  { label: "Design system", Icon: Brush2 },
  { label: "Designs for upcoming features", Icon: Designtools },
  { label: "Documentation", Icon: DocumentText },
  {
    label: "October 2,800 · November 3,900 · December ~9,000 visitors",
    Icon: TrendUp,
    wide: true,
  },
];

const EMPTY_FORM = { name: "", linkedin: "", email: "", note: "", offer: "" };

const STEP_ORDER = { details: 0, form: 1, success: 2 };

const stepVariants = {
  initial: (direction) => ({
    opacity: 0,
    y: direction > 0 ? 14 : -10,
  }),
  animate: {
    opacity: 1,
    y: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    y: direction > 0 ? -10 : 14,
  }),
};

const stepTransition = {
  duration: 0.28,
  ease: [0.25, 0.1, 0.25, 1],
};

const layoutTransition = {
  layout: { duration: 0.28, ease: [0.25, 0.1, 0.25, 1] },
};

const saleStepClass = "flex min-h-[29.5rem] flex-col justify-between gap-5";
const saleStepFieldsClass = "flex flex-col gap-5";

function ArrowIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTile({ children, tone = "neutral", size = "md" }) {
  const tones = {
    neutral: "bg-f8f8f8 text-[#17181A]",
    blue: "bg-[rgba(0,137,255,0.08)] text-primary-blue",
    green: "bg-[rgba(31,193,107,0.10)] text-[#1FC16B]",
  };
  const sizes = {
    sm: "h-8 w-8 rounded-[10px]",
    md: "h-10 w-10 rounded-xl",
    lg: "h-14 w-14 rounded-2xl",
  };
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${tones[tone]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

function AssetLabel({ label }) {
  const ref = useRef(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const measure = () => setTruncated(el.scrollWidth > el.clientWidth + 1);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [label]);

  const shellClassName = "min-w-0 flex-1 overflow-hidden";
  const textClassName = "block truncate whitespace-nowrap";

  if (!truncated) {
    return (
      <span className={shellClassName}>
        <span ref={ref} className={textClassName}>
          {label}
        </span>
      </span>
    );
  }

  return (
    <Tooltip tooltip={label} placement="top-start">
      <span className={`${shellClassName} cursor-default`}>
        <span ref={ref} className={textClassName}>
          {label}
        </span>
      </span>
    </Tooltip>
  );
}

const FORM_INPUT_PADDING = "py-3 pr-4 pl-11";
const FORM_INPUT_HEIGHT = "h-11";

function Field({ label, htmlFor, icon, children, compact = false }) {
  return (
    <div className={`flex flex-col ${compact ? "gap-1.5" : "gap-2"}`}>
      <label
        htmlFor={htmlFor}
        className="text-[#17181A] text-[13px] font-medium leading-4 tracking-[0.13px]"
      >
        {label}
      </label>
      {icon ? (
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8C97AC]">
            {icon}
          </span>
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export default function SaleNotice() {
  const [typedCount, setTypedCount] = useState(0);
  const [iconVisible, setIconVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState("details");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submittedOfferLabel, setSubmittedOfferLabel] = useState("");
  const [stepDirection, setStepDirection] = useState(1);

  const askingPriceUsd = getAskingPriceUsd();
  const priceLabel = formatUsd(askingPriceUsd);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setTypedCount(BANNER_TEXT.length);
      setIconVisible(true);
      return undefined;
    }

    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setTypedCount(count);
      if (count >= BANNER_TEXT.length) {
        window.clearInterval(timer);
        setIconVisible(true);
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  function goToStep(nextStep) {
    const currentOrder = STEP_ORDER[step] ?? 0;
    const nextOrder = STEP_ORDER[nextStep] ?? 0;
    setStepDirection(nextOrder >= currentOrder ? 1 : -1);
    setStep(nextStep);
  }

  function openModal() {
    setStepDirection(1);
    setStep("details");
    setOpen(true);
  }

  function closeModal() {
    if (submitting) return;
    setOpen(false);
  }

  function updateField(key) {
    return (event) => {
      setForm((current) => ({ ...current, [key]: event.target.value }));
    };
  }

  function updateOfferField(event) {
    const digits = event.target.value.replace(/[^\d]/g, "");
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    setForm((current) => ({ ...current, offer: formatted }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const offerUsd = parseUsdInput(form.offer);
    if (!offerUsd) {
      toast.error("Please enter your offer in USD.");
      return;
    }

    const linkedin = parseLinkedInUrl(form.linkedin);
    if (!linkedin) {
      toast.error("Please enter a valid LinkedIn profile URL.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/acquisition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, linkedin, offerUsd }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Could not send your interest.");
      }
      setSubmittedOfferLabel(formatUsd(offerUsd));
      goToStep("success");
      setForm(EMPTY_FORM);
    } catch (error) {
      toast.error(error.message || "Could not send your interest.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={openModal}
        aria-label={BANNER_TEXT}
        className="flex w-full items-center justify-center bg-primary-blue text-white cursor-pointer px-3 py-2.5 sm:px-4 sm:py-2 min-h-0 sm:min-h-8 touch-manipulation"
      >
        <span className="block max-w-full px-0.5 text-center text-[11px] leading-[15px] font-medium tracking-[0.12px] [text-wrap:balance] sm:hidden">
          {BANNER_TEXT}{" "}
          <span className="inline-block align-[-2px]">
            <ArrowIcon size={14} />
          </span>
        </span>

        <span className="relative hidden max-w-full sm:inline-flex items-center justify-center">
          <span
            className="invisible inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium leading-4 tracking-[0.12px]"
            aria-hidden="true"
          >
            {BANNER_TEXT}
            <ArrowIcon size={15} />
          </span>
          <span className="absolute inset-0 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium leading-4 tracking-[0.12px]">
            <span aria-hidden="true">{BANNER_TEXT.slice(0, typedCount)}</span>
            {iconVisible ? (
              <ArrowIcon size={15} />
            ) : (
              <span aria-hidden="true" className="inline-block h-3 w-px bg-white animate-pulse" />
            )}
          </span>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sale-backdrop"
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-6 bg-[rgba(15,17,23,0.42)] backdrop-blur-[14px] backdrop-saturate-150"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="sale-modal-title"
              className="relative w-full max-w-[580px] max-h-[min(760px,100%)] overflow-y-auto bg-white rounded-[28px] border border-white/60 ring-1 ring-black/[0.04] shadow-[0_32px_96px_-24px_rgba(15,17,23,0.45),0_2px_8px_rgba(15,17,23,0.06)]"
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-[28px] bg-[radial-gradient(120%_100%_at_0%_0%,rgba(0,137,255,0.10),transparent_60%)]"
              />

              <button
                type="button"
                aria-label="Close"
                onClick={closeModal}
                className="absolute top-4 right-4 z-10 h-8 w-8 inline-flex items-center justify-center rounded-full text-[#979797] hover:text-primary-black hover:bg-f8f8f8 transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 12L12 4M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <motion.div
                layout
                transition={layoutTransition}
                className="relative p-6 md:p-8 overflow-x-hidden"
              >
                <AnimatePresence mode="wait" custom={stepDirection} initial={false}>
                  {step === "success" ? (
                    <motion.div
                      key="success"
                      custom={stepDirection}
                      variants={stepVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={stepTransition}
                      className="flex flex-col items-center text-center gap-5 py-6"
                    >
                      <IconTile tone="green" size="lg">
                        <TickCircle size={28} color="currentColor" variant="Bulk" />
                      </IconTile>
                      <div className="flex flex-col items-center gap-2">
                        <HeadingBadge>INTEREST RECEIVED</HeadingBadge>
                        <h2
                          id="sale-modal-title"
                          className="font-rethinkSans font-bold text-primary-black text-[28px] leading-9 tracking-[0.28px]"
                        >
                          We received your {submittedOfferLabel} offer.
                        </h2>
                        <p className="text-[#474645] text-[15px] leading-6 max-w-[420px]">
                          Today&apos;s asking price is {priceLabel}. We will reply by email.
                        </p>
                      </div>
                      <ButtonBlack type="button" onClick={closeModal} ariaLabel="Close" width="w-fit">
                        Close
                      </ButtonBlack>
                    </motion.div>
                  ) : step === "form" ? (
                    <motion.form
                      key="form"
                      custom={stepDirection}
                      variants={stepVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={stepTransition}
                      onSubmit={handleSubmit}
                      autoComplete="on"
                      name="acquisition-interest"
                      className={saleStepClass}
                    >
                      <div className={`${saleStepFieldsClass} min-h-0 flex-1`}>
                      <div className="flex items-start gap-4 pr-8">
                        <button
                          type="button"
                          onClick={() => goToStep("details")}
                          disabled={submitting}
                          aria-label="Back"
                          className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-[#F1F1F1] bg-white text-[#17181A] hover:bg-f8f8f8 transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={18} color="currentColor" />
                        </button>
                        <div className="flex flex-col gap-1">
                          <h2
                            id="sale-modal-title"
                            className="font-rethinkSans font-bold text-primary-black text-[24px] leading-8 tracking-[0.24px]"
                          >
                            Express interest
                          </h2>
                          <p className="text-[#777] text-sm leading-5">
                            Submit your offer. We&apos;ll reply by email.
                          </p>
                        </div>
                      </div>

                      <Field
                        compact
                        label="Your offer (USD)"
                        htmlFor="sale-offer"
                        icon={
                          form.offer ? (
                            <span className="text-sm font-medium leading-4 text-[#17181A]">$</span>
                          ) : (
                            <Tag2 size={16} color="currentColor" />
                          )
                        }
                      >
                        <Input
                          id="sale-offer"
                          name="offer"
                          value={form.offer}
                          onChange={updateOfferField}
                          placeholder="e.g. 25,000"
                          inputMode="numeric"
                          autoComplete="transaction-amount"
                          height={FORM_INPUT_HEIGHT}
                          padding={FORM_INPUT_PADDING}
                          autoFocus
                          required
                          disabled={submitting}
                        />
                      </Field>

                      <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 min-[480px]:gap-5">
                        <Field
                          compact
                          label="Full name"
                          htmlFor="sale-name"
                          icon={<User size={16} color="currentColor" />}
                        >
                          <Input
                            id="sale-name"
                            name="name"
                            value={form.name}
                            onChange={updateField("name")}
                            placeholder="Name and surname"
                            autoComplete="section-acquisition name"
                            height={FORM_INPUT_HEIGHT}
                            padding={FORM_INPUT_PADDING}
                            required
                            disabled={submitting}
                          />
                        </Field>
                        <Field
                          compact
                          label="Email"
                          htmlFor="sale-email"
                          icon={<Sms size={16} color="currentColor" />}
                        >
                          <Input
                            id="sale-email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={updateField("email")}
                            placeholder="you@company.com"
                            autoComplete="section-acquisition email"
                            inputMode="email"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            height={FORM_INPUT_HEIGHT}
                            padding={FORM_INPUT_PADDING}
                            required
                            disabled={submitting}
                          />
                        </Field>
                      </div>
                      <Field
                        compact
                        label="LinkedIn"
                        htmlFor="sale-linkedin"
                        icon={<Link21 size={16} color="currentColor" />}
                      >
                        <Input
                          id="sale-linkedin"
                          type="text"
                          name="linkedin"
                          value={form.linkedin}
                          onChange={updateField("linkedin")}
                          placeholder="linkedin.com/in/..."
                          autoComplete="section-acquisition url"
                          inputMode="url"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          height={FORM_INPUT_HEIGHT}
                          padding={FORM_INPUT_PADDING}
                          required
                          disabled={submitting}
                        />
                      </Field>
                      <Field compact label="Note, if you want to add one" htmlFor="sale-note">
                        <textarea
                          id="sale-note"
                          name="note"
                          value={form.note}
                          onChange={updateField("note")}
                          placeholder="Optional"
                          disabled={submitting}
                          rows={3}
                          className="w-full rounded-xl border border-[#F4F4F4] bg-white px-4 py-3 text-[#17181A] text-sm leading-5 tracking-[0.14px] placeholder:text-[#8C97AC] hover:border-[rgba(0,137,255,0.20)] focus:border-[#0089FF] focus:outline-1 focus:outline-[rgba(0,137,255,0.12)] focus:outline-offset-2 resize-none"
                        />
                      </Field>
                      </div>

                      <div className="flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className="inline-flex items-center gap-2 text-[#8E8E8E] text-[12px] leading-4">
                          <ShieldTick size={14} color="currentColor" />
                          We only use these details to reply to you.
                        </span>
                        <ButtonBlack
                          type="submit"
                          ariaLabel="Send your offer"
                          width="w-fit"
                          disabled={submitting}
                          icon={submitting ? null : <ArrowIcon size={14} />}
                          iconClassName="text-white"
                        >
                          {submitting ? "Sending..." : "Send your offer"}
                        </ButtonBlack>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="details"
                      custom={stepDirection}
                      variants={stepVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={stepTransition}
                      className={saleStepClass}
                    >
                      <div className={`${saleStepFieldsClass} min-h-0 flex-1`}>
                      <div className="flex flex-col gap-3 pr-8">
                        <h2
                          id="sale-modal-title"
                          className="font-rethinkSans font-bold text-primary-black text-[28px] leading-9 tracking-[0.28px]"
                        >
                          Mues AI is for sale
                        </h2>
                        <p className="text-[#474645] text-[15px] leading-6">
                          One package: the product, marketing sites, domain, codebase, design system, documentation, roadmap, and brand assets.
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 -my-0.5">
                        <span className="text-[#8E8E8E] text-[12px] leading-4 tracking-[0.12px] uppercase">
                          What&apos;s included
                        </span>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {ASSETS.map(({ label, Icon, wide }, index) => (
                            <li
                              key={label}
                              className={`flex min-w-0 items-center gap-2 rounded-xl border border-[#F4F4F4] bg-white px-3 py-2 text-[12px] leading-4 text-[#17181A] sm:text-[13px] sm:leading-5 ${
                                wide || (ASSETS.length % 2 === 1 && index === ASSETS.length - 1)
                                  ? "sm:col-span-2"
                                  : ""
                              }`}
                            >
                              <IconTile tone="blue" size="sm">
                                <Icon size={16} color="currentColor" variant="Bulk" />
                              </IconTile>
                              <AssetLabel label={label} />
                            </li>
                          ))}
                        </ul>
                        <p className="text-[#8E8E8E] text-[12px] leading-[18px] tracking-[0.12px] sm:text-[13px] sm:leading-5">
                          After Meta launched muse.ai, our domain started receiving much more traffic and its
                          value keeps growing every day.
                        </p>
                      </div>
                      </div>

                      <ButtonBlack
                        type="button"
                        onClick={() => goToStep("form")}
                        ariaLabel="I'm interested"
                        width="w-full"
                        wrapperClassName="w-full shrink-0"
                        icon={<ArrowIcon size={16} />}
                        iconClassName="text-white"
                      >
                        I&apos;m interested
                      </ButtonBlack>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
