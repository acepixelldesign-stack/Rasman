'use client';

import { useId, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  Check,
  Minus,
  Plus,
} from 'lucide-react';
import { SITE_CONFIG, type Direction, type Locale } from '@/lib/config/site';
import {
  CORE_TEAM_MEMBERS,
  STUDIO_FOUNDER,
  getAboutLocalizedText,
} from '@/lib/data/about';
import {
  BLOG_POSTS,
  getBlogCategoryById,
  getBlogLocalizedText,
} from '@/lib/data/blog';
import type { HomeDictionary } from '@/lib/data/home';
import { cn } from '@/lib/utils';

interface HomeLowerSectionsProps {
  readonly copy: HomeDictionary;
  readonly locale: Locale;
  readonly direction: Direction;
}

const LEAD_MEMBERS = [STUDIO_FOUNDER, ...CORE_TEAM_MEMBERS.slice(0, 3)] as const;
const FEATURED_POSTS = BLOG_POSTS.slice(0, 3);

function ResilientImage({
  src,
  alt,
  className,
}: {
  readonly src: string;
  readonly alt: string;
  readonly className: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[var(--bg-surface-elevated)] text-xs text-[var(--ink-muted)] ${className}`}
      >
        <span className="px-4 text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HomeLowerSections({
  copy,
  locale,
  direction,
}: HomeLowerSectionsProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = direction === 'rtl';

  const [activeProcessIndex, setActiveProcessIndex] = useState(0);
  const [activeAwardIndex, setActiveAwardIndex] = useState(0);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    copy.faq.items[0]?.id ?? null
  );
  const newsletterFieldId = useId();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isNewsletterFocused, setIsNewsletterFocused] = useState(false);
  const [newsletterSubmitted, setNewsletterSubmitted] = useState(false);
  const isNewsletterFloating =
    isNewsletterFocused || newsletterEmail.length > 0;

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const BackwardArrow = isRtl ? ArrowRight : ArrowLeft;
  const DiagonalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const winnersCount = copy.awards.items.filter(
    (item) => item.result === 'winner'
  ).length;
  const shortlistedCount = copy.awards.items.filter(
    (item) => item.result === 'shortlisted'
  ).length;

  const activeAward =
    copy.awards.items[activeAwardIndex] ?? copy.awards.items[0];
  const activeTestimonial =
    copy.testimonials.items[activeTestimonialIndex] ??
    copy.testimonials.items[0];

  const handlePrevTestimonial = () => {
    setActiveTestimonialIndex(
      (prev) =>
        (prev - 1 + copy.testimonials.items.length) %
        copy.testimonials.items.length
    );
  };

  const handleNextTestimonial = () => {
    setActiveTestimonialIndex(
      (prev) => (prev + 1) % copy.testimonials.items.length
    );
  };

  const handleNewsletterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes('@')) return;
    setNewsletterSubmitted(true);
    setNewsletterEmail('');
  };

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      {/* =====================================================================
          08 / FIVE-STEP PROCESS TIMELINE
          ===================================================================== */}
      <section
        id="process"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.process.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.process.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
              {copy.process.subtitle}
            </p>
          </div>

          {/* Hairline horizontal track */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-5 hidden h-px bg-[var(--grid-line)] lg:block"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
              {copy.process.steps.map((step, index) => {
                const isActive = index === activeProcessIndex;
                return (
                  <button
                    key={step.index}
                    type="button"
                    onClick={() => setActiveProcessIndex(index)}
                    onMouseEnter={() => setActiveProcessIndex(index)}
                    aria-pressed={isActive}
                    className={`group relative flex flex-col items-start border border-[var(--grid-line)] p-6 text-start transition-colors duration-200 lg:border-y-0 lg:border-s-0 lg:first:border-s lg:pt-12 ${
                      isActive
                        ? 'bg-[var(--surface-hover)] text-[var(--ink-primary)]'
                        : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {/* Node intersection marker */}
                    <span
                      aria-hidden="true"
                      className={`mb-4 hidden h-2.5 w-2.5 border transition-colors duration-200 lg:absolute lg:top-[15px] lg:start-6 lg:mb-0 lg:block ${
                        isActive
                          ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)]'
                          : 'border-[var(--grid-line)] bg-[var(--bg-canvas)]'
                      }`}
                    />
                    <span
                      dir="ltr"
                      className={`bidi-isolate mb-4 text-xs tabular-nums transition-colors ${
                        isActive
                          ? 'text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {step.index}
                    </span>
                    <h3 className="mb-3 text-lg font-medium text-[var(--ink-primary)]">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {step.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          09 / STUDIO LEADERSHIP & AWARDS RECOGNITION
          ===================================================================== */}
      <section
        id="leadership"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px] space-y-20">
          {/* Leadership block */}
          <div>
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                  {copy.team.index}
                </p>
                <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                  {copy.team.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {copy.team.subtitle}
                </p>
              </div>
              <Link
                href={SITE_CONFIG.routes.about}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
              >
                <span>{copy.team.fullTeamCta}</span>
                <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {LEAD_MEMBERS.map((member) => {
                const name = getAboutLocalizedText(member.name, locale);
                const role = getAboutLocalizedText(member.role, locale);
                const alt = getAboutLocalizedText(member.portraitAlt, locale);
                return (
                  <article
                    key={member.id}
                    className="group flex flex-col border border-[var(--grid-line)] bg-[var(--bg-canvas)]"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)]">
                      <ResilientImage
                        src={member.portrait}
                        alt={alt}
                        className="h-full w-full object-cover object-top grayscale transition-transform duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-medium text-[var(--ink-primary)]">
                        {name}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--ink-muted)]">
                        {role}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Awards & Recognition split */}
          <div className="border-t border-[var(--grid-line)] pt-16">
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <h3 className="text-balance text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.18] tracking-tight text-[var(--ink-primary)]">
                  {copy.awards.title}
                </h3>
                <p className="mt-2 max-w-lg text-sm text-[var(--ink-secondary)]">
                  {copy.awards.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-8 border-t border-[var(--grid-line)] pt-4 lg:border-t-0 lg:pt-0">
                <div>
                  <p
                    dir="ltr"
                    className="bidi-isolate text-2xl font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {String(winnersCount).padStart(2, '0')}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {copy.awards.winnersLabel}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-8 w-px bg-[var(--grid-line)]"
                />
                <div>
                  <p
                    dir="ltr"
                    className="bidi-isolate text-2xl font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {String(shortlistedCount).padStart(2, '0')}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {copy.awards.shortlistedLabel}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
              <div className="divide-y divide-[var(--grid-line)] border-y border-[var(--grid-line)] lg:col-span-7">
                {copy.awards.items.map((award, index) => {
                  const isActive = index === activeAwardIndex;
                  const resultLabel =
                    award.result === 'winner'
                      ? copy.awards.winnerTag
                      : copy.awards.shortlistedTag;
                  return (
                    <Link
                      key={`${award.year}-${award.projectSlug}`}
                      href={`/projects/${award.projectSlug}`}
                      onMouseEnter={() => setActiveAwardIndex(index)}
                      onFocus={() => setActiveAwardIndex(index)}
                      className={`group flex flex-col justify-between gap-3 px-4 py-5 transition-colors duration-200 sm:flex-row sm:items-center ${
                        isActive
                          ? 'bg-[var(--surface-hover)]'
                          : 'hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          dir="ltr"
                          className="bidi-isolate shrink-0 text-xs tabular-nums text-[var(--ink-muted)]"
                        >
                          {award.year}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--ink-primary)]">
                            {award.title}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
                            <span>{award.projectTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span>{award.category}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
                        <span className="text-xs text-[var(--ink-muted)]">
                          {resultLabel}
                        </span>
                        <DiagonalArrow
                          className="h-4 w-4 text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>

              <div className="lg:col-span-5">
                {activeAward ? (
                  <Link
                    href={`/projects/${activeAward.projectSlug}`}
                    className="group relative block h-full min-h-[280px] overflow-hidden border border-[var(--grid-line)] bg-[var(--bg-surface-elevated)]"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeAward.projectSlug}
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.35, ease: SITE_CONFIG.motion.ease }}
                        className="h-full w-full"
                      >
                        <ResilientImage
                          src={activeAward.previewImage}
                          alt={activeAward.projectTitle}
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 text-white">
                      <p className="text-xs text-white/75">
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {activeAward.year}
                        </span>{' '}
                        · {activeAward.category}
                      </p>
                      <p className="mt-1 text-base font-medium">
                        {activeAward.projectTitle}
                      </p>
                    </div>
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10 / CLIENT TESTIMONIALS STAGE
          ===================================================================== */}
      <section
        id="clients"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.testimonials.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.testimonials.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span
                dir="ltr"
                className="bidi-isolate text-xs tabular-nums text-[var(--ink-muted)]"
              >
                {String(activeTestimonialIndex + 1).padStart(2, '0')} /{' '}
                {String(copy.testimonials.items.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={handlePrevTestimonial}
                aria-label={copy.testimonials.prevAria}
                className="flex h-10 w-10 items-center justify-center border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
              >
                <BackwardArrow className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextTestimonial}
                aria-label={copy.testimonials.nextAria}
                className="flex h-10 w-10 items-center justify-center border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
              >
                <ForwardArrow className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {activeTestimonial ? (
            <div className="grid grid-cols-1 gap-8 border border-[var(--grid-line)] lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between p-6 md:p-10 lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: SITE_CONFIG.motion.ease }}
                  >
                    <blockquote className="text-[clamp(1.2rem,2.1vw,1.7rem)] font-normal leading-[1.55] text-[var(--ink-primary)]">
                      “{activeTestimonial.quote}”
                    </blockquote>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--grid-line)] pt-6">
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {activeTestimonial.author}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {activeTestimonial.role}
                    </p>
                  </div>

                  <Link
                    href={`/projects/${activeTestimonial.projectSlug}`}
                    className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-4 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                  >
                    <span>
                      {copy.testimonials.viewProjectCta} ·{' '}
                      {activeTestimonial.projectTitle}
                    </span>
                    <DiagonalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="relative aspect-[4/3] overflow-hidden border-t border-[var(--grid-line)] bg-[var(--bg-surface-elevated)] lg:col-span-5 lg:aspect-auto lg:min-h-[360px] lg:border-s lg:border-t-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial.image}
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.35, ease: SITE_CONFIG.motion.ease }}
                    className="h-full w-full"
                  >
                    <ResilientImage
                      src={activeTestimonial.image}
                      alt={activeTestimonial.projectTitle}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          ) : null}

          {/* Bottom 3-column selector rail */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {copy.testimonials.items.map((item, idx) => {
              const isSelected = idx === activeTestimonialIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTestimonialIndex(idx)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start border border-[var(--grid-line)] p-4 text-start transition-colors duration-200 ${
                    isSelected
                      ? 'bg-[var(--surface-hover)] text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                    <span dir="ltr" className="bidi-isolate tabular-nums">
                      {item.index}
                    </span>
                    <span className="truncate">{item.projectTitle}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                    {item.author}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          11 / ARCHITECTURAL SECTION A–A SVG DRAWING
          ===================================================================== */}
      <section
        id="section-study"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.sectionDrawing.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.sectionDrawing.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.sectionDrawing.subtitle}
              </p>
            </div>
            <div
              dir="ltr"
              className="bidi-isolate flex items-center gap-3 text-xs tabular-nums text-[var(--ink-muted)]"
            >
              <span>{copy.sectionDrawing.sheetCode}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.sectionDrawing.scaleLabel}</span>
            </div>
          </div>

          <div className="border border-[var(--grid-line)] bg-[var(--bg-canvas)] p-6 md:p-10">
            <svg
              viewBox="0 0 1120 400"
              role="img"
              aria-label={copy.sectionDrawing.title}
              className="h-auto w-full text-[var(--ink-primary)]"
            >
              {/* Ground datum line */}
              <motion.line
                x1="36"
                y1="304"
                x2="1084"
                y2="304"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.35"
                strokeDasharray="6 6"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.9, ease: SITE_CONFIG.motion.ease }}
              />

              {/* Sunken courtyard earth profile */}
              <motion.path
                d="M 36 304 L 340 304 L 340 356 L 780 356 L 780 304 L 1084 304"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.1, ease: SITE_CONFIG.motion.ease }}
              />

              {/* Left thick thermal masonry volume + cantilever roof */}
              <motion.path
                d="M 110 304 L 110 120 L 420 120 L 420 142 L 340 142 L 340 304"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 1.1,
                  delay: 0.12,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />
              <motion.rect
                x="132"
                y="142"
                width="186"
                height="162"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.45"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.9,
                  delay: 0.25,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />

              {/* Right thermal pavilion + wind tower shaft */}
              <motion.path
                d="M 780 304 L 780 142 L 700 142 L 700 120 L 1010 120 L 1010 304"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 1.1,
                  delay: 0.18,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />
              {/* Clerestory thermal chimney */}
              <motion.path
                d="M 880 120 L 880 64 L 964 64 L 964 120"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.85,
                  delay: 0.3,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />

              {/* Reflecting water basin in sunken court */}
              <motion.line
                x1="440"
                y1="348"
                x2="680"
                y2="348"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeOpacity="0.65"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.7,
                  delay: 0.35,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />

              {/* Solar ray angles (summer 76° & winter 31°) */}
              <motion.line
                x1="560"
                y1="38"
                x2="424"
                y2="296"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  delay: 0.4,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />
              <motion.line
                x1="690"
                y1="62"
                x2="264"
                y2="298"
                stroke="currentColor"
                strokeWidth="1"
                strokeOpacity="0.3"
                strokeDasharray="3 5"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.8,
                  delay: 0.48,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />

              {/* Passive stack airflow curve */}
              <motion.path
                d="M 560 338 C 610 292, 740 264, 835 236 C 895 218, 922 162, 922 76"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeOpacity="0.55"
                strokeDasharray="5 4"
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 1.0,
                  delay: 0.5,
                  ease: SITE_CONFIG.motion.ease,
                }}
              />

              {/* Callout markers A1–A4 */}
              {[
                { code: 'A1', cx: 380, cy: 130 },
                { code: 'A2', cx: 120, cy: 224 },
                { code: 'A3', cx: 534, cy: 88 },
                { code: 'A4', cx: 560, cy: 356 },
              ].map((marker) => (
                <g key={marker.code}>
                  <circle
                    cx={marker.cx}
                    cy={marker.cy}
                    r="13"
                    fill="var(--bg-canvas)"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <text
                    x={marker.cx}
                    y={marker.cy + 4}
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize="10"
                    fontFamily="var(--font-latin), monospace"
                  >
                    {marker.code}
                  </text>
                </g>
              ))}
            </svg>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[var(--grid-line)] pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {copy.sectionDrawing.callouts.map((callout) => (
                <div
                  key={callout.code}
                  className="flex items-baseline justify-between gap-4 border border-[var(--grid-line)] p-4"
                >
                  <div>
                    <span
                      dir="ltr"
                      className="bidi-isolate text-[11px] tabular-nums text-[var(--ink-muted)]"
                    >
                      {callout.code}
                    </span>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {callout.label}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className="bidi-isolate shrink-0 text-sm font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {callout.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          12A / NOTES ON SPACE — RASMAN MAGAZINE
          ===================================================================== */}
      <section
        id="magazine"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.journal.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.journal.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-[var(--ink-secondary)]">
                {copy.journal.subtitle}
              </p>
            </div>
            <Link
              href="/magazine"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
            >
              <span>{copy.journal.viewAllCta}</span>
              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {FEATURED_POSTS.map((post) => {
              const category = getBlogCategoryById(post.categoryId);
              const title = getBlogLocalizedText(post.title, locale);
              const excerpt = getBlogLocalizedText(post.excerpt, locale);
              const coverAlt = getBlogLocalizedText(post.coverAlt, locale);
              const fullDate = getBlogLocalizedText(post.fullDate, locale);
              return (
                <Link
                  key={post.slug}
                  href={`/magazine/${post.slug}`}
                  className="group flex flex-col border border-[var(--grid-line)] bg-[var(--bg-canvas)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)]">
                    <ResilientImage
                      src={post.coverImage}
                      alt={coverAlt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span>{getBlogLocalizedText(category.label, locale)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {post.readMinutes} {copy.journal.readSuffix}
                      </span>
                    </p>
                    <h3 className="mt-3 text-base font-medium leading-snug text-[var(--ink-primary)]">
                      {title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {excerpt}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-[var(--grid-line)] pt-4 text-xs text-[var(--ink-muted)]">
                      <span>{fullDate}</span>
                      <DiagonalArrow
                        className="h-3.5 w-3.5 text-[var(--ink-primary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          12B / FAQ ACCORDION
          ===================================================================== */}
      <section
        id="faq"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.faq.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.faq.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.faq.subtitle}
              </p>
            </div>

            <div className="divide-y divide-[var(--grid-line)] border-y border-[var(--grid-line)] lg:col-span-8">
              {copy.faq.items.map((item, idx) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-5 text-start transition-colors duration-200 hover:text-[var(--ink-primary)]"
                    >
                      <span className="flex items-baseline gap-4">
                        <span
                          dir="ltr"
                          className="bidi-isolate shrink-0 text-xs tabular-nums text-[var(--ink-muted)]"
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-sm font-medium text-[var(--ink-primary)] md:text-base">
                          {item.question}
                        </span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--grid-line)] text-[var(--ink-primary)]">
                        {isOpen ? (
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, height: 0 }
                          }
                          transition={{
                            duration: 0.25,
                            ease: SITE_CONFIG.motion.ease,
                          }}
                          className="overflow-hidden"
                        >
                          <p className="pb-6 ps-8 text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          12C / EDITORIAL CLOSING CTA & ARCHITECTURAL FOOTER
          ===================================================================== */}
      <footer className="px-6 py-16 md:px-10 md:py-24 desktop:px-14">
        <div className="mx-auto max-w-[1280px]">
          <div className="grid grid-cols-1 gap-10 border-b border-[var(--grid-line)] pb-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)]">
                {copy.closing.eyebrow}
              </p>
              <h2 className="text-balance text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.12] tracking-tight text-[var(--ink-primary)]">
                {copy.closing.title}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.closing.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/panel/auth"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[var(--btn-start-bg)] px-6 py-2.5 text-xs font-medium text-[var(--btn-start-ink)] transition-colors duration-200 hover:bg-[var(--btn-start-hover)]"
                >
                  <span>{copy.closing.startProjectCta}</span>
                  <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={SITE_CONFIG.routes.contact}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-6 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                >
                  <span>{copy.closing.contactCta}</span>
                </Link>
              </div>
            </div>

            {/* Newsletter & studio details */}
            <div className="space-y-6 lg:col-span-5">
              <div>
                {newsletterSubmitted ? (
                  <div className="flex items-center gap-2.5 border border-[var(--grid-line)] bg-[var(--surface-hover)] px-4 py-3 text-xs text-[var(--ink-primary)]">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{copy.closing.newsletterSuccess}</span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleNewsletterSubmit}
                    className="flex flex-col gap-3 sm:flex-row sm:items-end"
                  >
                    <div className="relative flex flex-1 flex-col pt-4 text-start">
                      <label
                        htmlFor={newsletterFieldId}
                        className={cn(
                          'pointer-events-none absolute start-0 max-w-full truncate leading-[1.4] transition-all duration-200 ease-out',
                          isNewsletterFloating
                            ? 'top-0 text-[11px] font-medium'
                            : 'top-[27px] text-[13px] font-normal',
                          isNewsletterFocused
                            ? 'text-[var(--ink-primary)]'
                            : isNewsletterFloating
                              ? 'text-[var(--ink-secondary)]'
                              : 'text-[var(--ink-muted)]'
                        )}
                      >
                        {copy.closing.newsletterLabel}
                      </label>
                      <input
                        id={newsletterFieldId}
                        type="email"
                        required
                        dir="ltr"
                        value={newsletterEmail}
                        onFocus={() => setIsNewsletterFocused(true)}
                        onBlur={() => setIsNewsletterFocused(false)}
                        onChange={(event) =>
                          setNewsletterEmail(event.target.value)
                        }
                        placeholder={copy.closing.newsletterPlaceholder}
                        className={cn(
                          'h-11 w-full rounded-none border-0 border-b border-[var(--grid-line)] bg-transparent px-0 text-start text-[13px] text-[var(--ink-primary)] rtl:text-end',
                          'placeholder:text-[var(--ink-muted)] placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-150 focus:border-b-[var(--ink-primary)] focus:outline-none focus:placeholder:opacity-100'
                        )}
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap bg-[var(--btn-start-bg)] px-5 text-xs font-medium text-[var(--btn-start-ink)] transition-colors duration-200 hover:bg-[var(--btn-start-hover)]"
                    >
                      {copy.closing.newsletterSubmit}
                    </button>
                  </form>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-[var(--grid-line)] pt-5 text-xs">
                <div>
                  <p className="text-[var(--ink-muted)]">
                    {copy.closing.studioLabel}
                  </p>
                  <p className="mt-1 font-medium text-[var(--ink-primary)]">
                    {copy.closing.studioLocations}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--ink-muted)]">
                    {copy.closing.emailHeading}
                  </p>
                  <a
                    href={`mailto:${copy.closing.emailLabel}`}
                    dir="ltr"
                    className="bidi-isolate mt-1 inline-block font-medium text-[var(--ink-primary)] underline-offset-4 hover:underline"
                  >
                    {copy.closing.emailLabel}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Oversized RASMAN architectural wordmark with corner crosshairs */}
          <div className="relative my-10 border border-[var(--grid-line)] px-4 py-8 text-center md:py-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -start-2 select-none text-xs leading-none text-[var(--ink-muted)]"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -end-2 select-none text-xs leading-none text-[var(--ink-muted)]"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -start-2 select-none text-xs leading-none text-[var(--ink-muted)]"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -end-2 select-none text-xs leading-none text-[var(--ink-muted)]"
            >
              +
            </span>

            <p
              dir="ltr"
              style={{ fontFamily: 'var(--font-wordmark), Georgia, serif' }}
              className="bidi-isolate select-none text-[clamp(3.25rem,12vw,9.5rem)] font-light leading-none tracking-[0.22em] text-[var(--ink-primary)]"
            >
              RASMAN
            </p>
          </div>

          {/* Bottom copyright & back to top */}
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
            <p>{copy.closing.copyright}</p>
            <button
              type="button"
              onClick={handleScrollToTop}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-4 py-2 text-xs text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
            >
              <span>{copy.closing.backToTop}</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
