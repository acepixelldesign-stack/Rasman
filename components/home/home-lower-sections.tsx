'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { FaInstagram, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { SITE_CONFIG, type Direction, type Locale } from '@/lib/config/site';
import {
  STUDIO_CONTACT,
  type ContactSocialPlatform,
} from '@/lib/data/contact';
import { useAppContext } from '@/components/providers/app-provider';
import { RasmanLogo } from '@/components/brand/rasman-logo';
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

const FEATURED_POSTS = BLOG_POSTS.slice(0, 3);
const SCROLL_VIEWPORT = { once: true, amount: 0.16 } as const;

function renderSocialIcon(platform: ContactSocialPlatform) {
  switch (platform) {
    case 'instagram':
      return <FaInstagram size={15} aria-hidden="true" />;
    case 'linkedin':
      return <FaLinkedinIn size={14} aria-hidden="true" />;
    case 'x':
      return <FaXTwitter size={14} aria-hidden="true" />;
  }
}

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
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function RailCrosshair({ className }: { readonly className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute z-[35] block h-[13px] w-[13px]',
        className
      )}
    >
      <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
      <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
    </span>
  );
}

function SectionBottomCrosshairs() {
  return (
    <>
      <RailCrosshair className="-bottom-[7px] -start-[7px]" />
      <RailCrosshair className="-bottom-[7px] -end-[7px]" />
    </>
  );
}

export function HomeLowerSections({
  copy,
  locale,
  direction,
}: HomeLowerSectionsProps) {
  const { dictionary } = useAppContext();
  const prefersReducedMotion = useReducedMotion();
  const isRtl = direction === 'rtl';

  const [activeProcessIndex, setActiveProcessIndex] = useState(0);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    copy.faq.items[0]?.id ?? null
  );
  const [isMobileFooterLinksOpen, setIsMobileFooterLinksOpen] = useState(false);

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const DiagonalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;
  const PrevChevron = isRtl ? ChevronRight : ChevronLeft;
  const NextChevron = isRtl ? ChevronLeft : ChevronRight;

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

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  // Hamburger navigation links without the standalone "Projects" wrapper link
  const footerNavLinks = SITE_CONFIG.navigation.flatMap<{
    readonly id: string;
    readonly href: string;
    readonly label: string;
  }>((item) => {
    if (item.children && item.children.length > 0) {
      return item.children.map((sub) => ({
        id: sub.id,
        href: sub.href,
        label: dictionary.navigation.subItems[sub.id],
      }));
    }
    return [
      {
        id: item.id,
        href: item.href ?? '/',
        label: dictionary.navigation.items[item.id],
      },
    ];
  });

  return (
    <>
      {/* =====================================================================
          06 / FIVE-STEP PROCESS TIMELINE
          ===================================================================== */}
      <section
        id="process"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SCROLL_VIEWPORT}
            transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
            className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end"
          >
            <div className="lg:col-span-7">
              <p className="mb-2.5 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.process.index}
              </p>
              <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.process.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
              {copy.process.subtitle}
            </p>
          </motion.div>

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
                  <motion.button
                    key={step.index}
                    type="button"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 22 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SCROLL_VIEWPORT}
                    transition={{
                      duration: 0.5,
                      delay: prefersReducedMotion ? 0 : index * 0.08,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                    onClick={() => setActiveProcessIndex(index)}
                    onMouseEnter={() => setActiveProcessIndex(index)}
                    aria-pressed={isActive}
                    className={`group relative flex cursor-pointer flex-col items-start border border-[var(--grid-line)] p-5 text-start transition-colors duration-200 lg:border-y-0 lg:border-s-0 lg:first:border-s lg:pt-12 ${
                      isActive
                        ? 'bg-[var(--surface-hover)] text-[var(--ink-primary)]'
                        : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    {/* Node intersection marker */}
                    <span
                      aria-hidden="true"
                      className={`mb-4 hidden h-2.5 w-2.5 border transition-colors duration-200 lg:absolute lg:top-[15px] lg:start-5 lg:mb-0 lg:block ${
                        isActive
                          ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)]'
                          : 'border-[var(--grid-line)] bg-[var(--bg-canvas)]'
                      }`}
                    />
                    <span
                      dir="ltr"
                      className={`bidi-isolate mb-3 text-xs tabular-nums transition-colors ${
                        isActive
                          ? 'text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {step.index}
                    </span>
                    <h3 className="mb-2.5 text-base font-medium text-[var(--ink-primary)] desktop:text-lg">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {step.summary}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        <SectionBottomCrosshairs />
      </section>

      {/* =====================================================================
          07 / LEADERSHIP VOICES — SINGLE-LINE HEADING & SUBTITLE
          ===================================================================== */}
      <section
        id="clients"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SCROLL_VIEWPORT}
            transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
            className="mb-8 desktop:mb-10"
          >
            <h2 className="text-[clamp(1.35rem,2.35vw,2.2rem)] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--ink-primary)] rtl:tracking-normal lg:whitespace-nowrap">
              {copy.testimonials.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)] md:text-[15px] lg:whitespace-nowrap">
              {copy.testimonials.subtitle}
            </p>
          </motion.div>

          {activeTestimonial ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
              {/* Start Column: Compact 2x2 Square Portrait Selector Grid */}
              <div className="grid w-full max-w-[420px] grid-cols-2 gap-3 sm:gap-3.5 lg:col-span-5 lg:max-w-[min(390px,calc(var(--section-h)*0.52))]">
                {copy.testimonials.items.map((item, idx) => {
                  const isSelected = idx === activeTestimonialIndex;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 18, scale: 0.97 }
                      }
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={SCROLL_VIEWPORT}
                      transition={{
                        duration: 0.5,
                        delay: prefersReducedMotion ? 0 : idx * 0.08,
                        ease: SITE_CONFIG.motion.ease,
                      }}
                      onClick={() => setActiveTestimonialIndex(idx)}
                      aria-pressed={isSelected}
                      aria-label={item.author}
                      className="group relative aspect-square w-full cursor-pointer overflow-hidden rounded-[6px] bg-[var(--bg-surface-elevated)] text-start focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--ink-primary)]"
                    >
                      <ResilientImage
                        src={item.image}
                        alt={item.author}
                        className={cn(
                          'h-full w-full object-cover object-top transition-all duration-300',
                          isSelected
                            ? 'opacity-100 scale-100'
                            : 'opacity-35 grayscale-[15%] group-hover:opacity-75'
                        )}
                      />
                    </motion.button>
                  );
                })}
              </div>

              {/* End Column: Editorial Statement + Attribution & Full-Radius Controls */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SCROLL_VIEWPORT}
                transition={{
                  duration: 0.55,
                  delay: prefersReducedMotion ? 0 : 0.12,
                  ease: SITE_CONFIG.motion.ease,
                }}
                className="flex flex-col justify-between gap-8 lg:col-span-7"
              >
                <div className="pt-1">
                  <AnimatePresence mode="wait">
                    <motion.blockquote
                      key={activeTestimonial.id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: 0, y: -8 }
                      }
                      transition={{
                        duration: 0.32,
                        ease: SITE_CONFIG.motion.ease,
                      }}
                      className="text-[clamp(1.15rem,2.1vw,1.7rem)] font-normal leading-[1.65] text-[var(--ink-primary)]"
                    >
                      {activeTestimonial.quote}
                    </motion.blockquote>
                  </AnimatePresence>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-6 pt-2">
                  {/* Quote mark + Author & Role */}
                  <div>
                    <span
                      aria-hidden="true"
                      className="mb-1.5 block font-serif text-4xl leading-none text-[var(--ink-muted)]/35 select-none md:text-5xl"
                    >
                      “
                    </span>
                    <p className="text-base font-medium text-[var(--ink-primary)]">
                      {activeTestimonial.author}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-muted)] md:text-sm">
                      {activeTestimonial.role}
                    </p>
                  </div>

                  {/* Full-Radius Prev / Counter / Next Controls */}
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={handlePrevTestimonial}
                      aria-label={copy.testimonials.prevAria}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                    >
                      <PrevChevron className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <span
                      dir="ltr"
                      className="bidi-isolate min-w-[66px] text-center text-xs tabular-nums text-[var(--ink-muted)] md:text-sm"
                    >
                      <span className="font-medium text-[var(--ink-primary)]">
                        ({String(activeTestimonialIndex + 1).padStart(2, '0')})
                      </span>{' '}
                      / {String(copy.testimonials.items.length).padStart(2, '0')}
                    </span>

                    <button
                      type="button"
                      onClick={handleNextTestimonial}
                      aria-label={copy.testimonials.nextAria}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                    >
                      <NextChevron className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          ) : null}
        </div>

        <SectionBottomCrosshairs />
      </section>

      {/* =====================================================================
          08 / RASMAN MAGAZINE
          ===================================================================== */}
      <section
        id="magazine"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SCROLL_VIEWPORT}
            transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
            className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
          >
            <div>
              <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.journal.title}
              </h2>
              <p className="mt-2.5 max-w-xl text-sm text-[var(--ink-secondary)]">
                {copy.journal.subtitle}
              </p>
            </div>
            <Link
              href="/magazine"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
            >
              <span>{copy.journal.viewAllCta}</span>
              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 desktop:gap-6">
            {FEATURED_POSTS.map((post, idx) => {
              const category = getBlogCategoryById(post.categoryId);
              const title = getBlogLocalizedText(post.title, locale);
              const excerpt = getBlogLocalizedText(post.excerpt, locale);
              const coverAlt = getBlogLocalizedText(post.coverAlt, locale);
              const fullDate = getBlogLocalizedText(post.fullDate, locale);
              return (
                <motion.div
                  key={post.slug}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SCROLL_VIEWPORT}
                  transition={{
                    duration: 0.56,
                    delay: prefersReducedMotion ? 0 : idx * 0.1,
                    ease: SITE_CONFIG.motion.ease,
                  }}
                  className="flex"
                >
                  <Link
                    href={`/magazine/${post.slug}`}
                    className="group flex w-full flex-col border border-[var(--grid-line)] bg-[var(--bg-canvas)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)] desktop:aspect-auto desktop:h-[clamp(130px,calc(var(--section-h)*0.27),210px)]">
                      <ResilientImage
                        src={post.coverImage}
                        alt={coverAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5 desktop:p-6">
                      <p className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span>
                          {getBlogLocalizedText(category.label, locale)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {post.readMinutes} {copy.journal.readSuffix}
                        </span>
                      </p>
                      <h3 className="mt-2.5 text-base font-medium leading-snug text-[var(--ink-primary)]">
                        {title}
                      </h3>
                      <p className="mt-2 mb-6 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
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
                </motion.div>
              );
            })}
          </div>
        </div>

        <SectionBottomCrosshairs />
      </section>

      {/* =====================================================================
          09 / FAQ ACCORDION
          ===================================================================== */}
      <section
        id="faq"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SCROLL_VIEWPORT}
              transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
              className="lg:col-span-4"
            >
              <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.faq.title}
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.faq.subtitle}
              </p>
            </motion.div>

            <div className="divide-y divide-[var(--grid-line)] border-y border-[var(--grid-line)] lg:col-span-8">
              {copy.faq.items.map((item, idx) => {
                const isOpen = openFaqId === item.id;
                return (
                  <motion.div
                    key={item.id}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 16 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SCROLL_VIEWPORT}
                    transition={{
                      duration: 0.48,
                      delay: prefersReducedMotion ? 0 : idx * 0.055,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      aria-expanded={isOpen}
                      className="flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-start transition-colors duration-200 hover:text-[var(--ink-primary)]"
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
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200',
                          isOpen && 'rotate-180'
                        )}
                        aria-hidden="true"
                      />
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
                          <p className="pb-5 ps-8 text-sm leading-relaxed text-[var(--ink-secondary)]">
                            {item.answer}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        <SectionBottomCrosshairs />
      </section>

      {/* =====================================================================
          10 / FULL-VIEWPORT ARCHITECTURAL FOOTER WITH MILLIMETER GRID
          ===================================================================== */}
      <footer className="footer-millimeter-grid flex min-h-[var(--section-h)] w-full flex-col justify-between bg-[var(--bg-canvas)] desktop:h-[var(--section-h)]">
        {/* Top Editorial Content + Aligned Navigation Links & Contact Socials */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
          className="flex flex-1 flex-col justify-center px-4 py-10 md:px-10 desktop:px-14 desktop:py-6"
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="max-w-2xl">
              <p className="mb-2.5 text-xs tracking-[0.14em] text-[var(--ink-muted)]">
                {copy.closing.eyebrow}
              </p>
              <h2 className="text-balance text-[clamp(1.45rem,2.75vw,2.4rem)] font-medium leading-[1.2] tracking-tight text-[var(--ink-primary)]">
                {copy.closing.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.closing.subtitle}
              </p>
            </div>

            {/* Aligned Bar: Site Navigation Links (Start) + Contact Social Icons (End) */}
            <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              {/* Mobile Collapsible Accordion for Site Links */}
              <div className="w-full border-y border-[var(--grid-line)] lg:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setIsMobileFooterLinksOpen((prev) => !prev)
                  }
                  aria-expanded={isMobileFooterLinksOpen}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 py-3 text-start text-sm font-medium text-[var(--ink-primary)]"
                >
                  <span>{copy.closing.linksToggleLabel}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200',
                      isMobileFooterLinksOpen && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isMobileFooterLinksOpen ? (
                    <motion.nav
                      aria-label={dictionary.navigation.navAriaLabel}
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
                        duration: 0.24,
                        ease: SITE_CONFIG.motion.ease,
                      }}
                      className="overflow-hidden"
                    >
                      <ul className="flex flex-col gap-3 pb-4 pt-1">
                        {footerNavLinks.map((link) => (
                          <li key={`mobile-${link.id}-${link.href}`}>
                            <Link
                              href={link.href}
                              className="group relative inline-flex pb-1 text-sm font-normal text-[var(--ink-secondary)] transition-colors duration-200 hover:text-[var(--brand-primary)]"
                            >
                              <span>{link.label}</span>
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[var(--brand-primary)] transition-transform duration-300 ease-out group-hover:scale-x-100 rtl:origin-right"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.nav>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Desktop Inline Site Navigation Links with Brand-Green Hover Underline */}
              <nav
                aria-label={dictionary.navigation.navAriaLabel}
                className="hidden lg:block"
              >
                <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
                  {footerNavLinks.map((link) => (
                    <li key={`${link.id}-${link.href}`}>
                      <Link
                        href={link.href}
                        className="group relative inline-flex pb-1 text-sm font-normal text-[var(--ink-secondary)] transition-colors duration-200 hover:text-[var(--brand-primary)]"
                      >
                        <span>{link.label}</span>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[var(--brand-primary)] transition-transform duration-300 ease-out group-hover:scale-x-100 rtl:origin-right"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Contact Social Links Aligned Horizontally with Footer Navigation Links */}
              <nav
                aria-label={dictionary.contact.socialLabel}
                className="flex shrink-0 items-center gap-2.5"
              >
                {STUDIO_CONTACT.socials.map((social) => (
                  <a
                    key={social.platform}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={dictionary.socials[social.platform]}
                    className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-full',
                      'border border-[var(--grid-line-strong)] bg-[var(--bg-canvas)]/80 backdrop-blur-sm',
                      'text-[var(--ink-secondary)] transition-colors duration-300',
                      'hover:border-[var(--brand-primary)] hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)]'
                    )}
                  >
                    {renderSocialIcon(social.platform)}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </motion.div>

        {/* Flush Full-Bleed Photo Frame Sized Strictly by Full-Width Stretched White Logotype (24px Mobile / 48px Desktop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SCROLL_VIEWPORT}
          transition={{ duration: 0.6, ease: SITE_CONFIG.motion.ease }}
          className="relative w-full shrink-0 border-t border-[var(--grid-line)]"
        >
          <RailCrosshair className="-top-[7px] -start-[7px]" />
          <RailCrosshair className="-top-[7px] -end-[7px]" />
          <RailCrosshair className="-bottom-[7px] -start-[7px]" />
          <RailCrosshair className="-bottom-[7px] -end-[7px]" />

          <div className="relative w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/aistudio/footer_9d57bf8d.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/30"
            />
            <div className="relative z-10 w-full p-6 desktop:p-12">
              <RasmanLogo
                variant="wordmark"
                label={dictionary.brand.logotype}
                className="block h-auto w-full text-white"
              />
            </div>
          </div>
        </motion.div>

        {/* Flush Lowest Strip: Copyright + Flush Back-to-Top (Full-Width on Mobile, Flush Cell on Desktop) */}
        <div className="w-full shrink-0 border-t border-[var(--grid-line)] bg-[var(--bg-canvas)]">
          <div className="flex flex-col md:h-[48px] md:flex-row md:items-stretch md:justify-between">
            <p className="flex items-center justify-center px-4 py-3 text-center text-xs text-[var(--ink-muted)] md:justify-start md:px-6 md:py-0 md:text-start">
              {copy.closing.copyright}
            </p>
            <button
              type="button"
              onClick={handleScrollToTop}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none border-t border-[var(--grid-line)] bg-transparent px-6 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--brand-primary)] md:h-full md:w-auto md:border-t-0 md:border-s"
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
