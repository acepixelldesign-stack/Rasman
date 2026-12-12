'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
} from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import { getDirectionForLocale, SITE_CONFIG } from '@/lib/config/site';
import { getHomeDictionary } from '@/lib/data/home';
import {
  ARCHITECTURAL_PROJECTS,
  getProjectLocalizedText,
  type ProjectLocationId,
} from '@/lib/data/projects';
import { HomeLowerSections } from '@/components/home/home-lower-sections';

const SELECTED_PROJECTS = ARCHITECTURAL_PROJECTS.slice(0, 6);

const LOCATION_LABELS: Record<
  Exclude<ProjectLocationId, 'all'>,
  { readonly en: string; readonly fa: string }
> = {
  yazd: { en: 'Yazd', fa: 'یزد' },
  shiraz: { en: 'Shiraz', fa: 'شیراز' },
  kashan: { en: 'Kashan', fa: 'کاشان' },
  lavasan: { en: 'Lavasan', fa: 'لواسان' },
  tehran: { en: 'Tehran', fa: 'تهران' },
  isfahan: { en: 'Isfahan', fa: 'اصفهان' },
};

function computeDaylightVisuals(hour: number) {
  // Normalized daylight arc: 6 = dawn, 12–13 = solar zenith, 17 = golden hour, 21 = quiet night
  const normalized = (hour - 6) / 15; // 0..1
  const solarCurve = Math.sin(Math.min(1, Math.max(0, normalized * 1.05)) * Math.PI);

  const brightness = Number((0.42 + solarCurve * 0.68).toFixed(2));
  const contrast = Number((1.06 + (1 - solarCurve) * 0.14).toFixed(2));
  const sepia = hour >= 15 && hour <= 18 ? 0.24 : hour <= 7 ? 0.12 : 0.04;
  const saturate = hour >= 19 ? 0.78 : hour >= 15 && hour <= 17 ? 1.12 : 0.96;

  // Sunbeam angle moves steadily from morning east to evening west
  const beamAngle = Math.round(122 - normalized * 68);
  const beamOpacity = Number((0.06 + solarCurve * 0.24).toFixed(2));
  const eveningGlow =
    hour >= 18 ? Number(((hour - 17) / 4) * 0.45).toFixed(2) : '0';
  const dawnTint =
    hour <= 8 ? Number(((9 - hour) / 3) * 0.22).toFixed(2) : '0';

  return {
    filter: `brightness(${brightness}) contrast(${contrast}) sepia(${sepia}) saturate(${saturate})`,
    beamAngle,
    beamOpacity,
    eveningGlow: Number(eveningGlow),
    dawnTint: Number(dawnTint),
  };
}

function StageImage({
  src,
  alt,
  className,
  style,
}: {
  readonly src: string;
  readonly alt: string;
  readonly className: string;
  readonly style?: React.CSSProperties;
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
      style={style}
    />
  );
}

export function HomeStage() {
  const { locale } = useAppContext();
  const direction = getDirectionForLocale(locale);
  const prefersReducedMotion = useReducedMotion();
  const isRtl = direction === 'rtl';

  const copy = useMemo(() => getHomeDictionary(locale), [locale]);

  const [hoveredProjectSlug, setHoveredProjectSlug] = useState<string>(
    SELECTED_PROJECTS[0]?.slug ?? ''
  );
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const [daylightHour, setDaylightHour] = useState<number>(9);

  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;
  const DiagonalArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  const activeProject =
    SELECTED_PROJECTS.find((item) => item.slug === hoveredProjectSlug) ??
    SELECTED_PROJECTS[0];

  const activeChapter =
    copy.story.chapters[activeChapterIndex] ?? copy.story.chapters[0];

  const daylightVisuals = useMemo(
    () => computeDaylightVisuals(daylightHour),
    [daylightHour]
  );

  const formattedHour = `${String(daylightHour).padStart(2, '0')}:00`;
  const activeHourCaption =
    copy.daylight.hourCaptions[daylightHour] ??
    copy.daylight.hourCaptions[9] ??
    '';

  return (
    <div className="w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* =====================================================================
          01 / ARCHITECTURAL HERO
          ===================================================================== */}
      <section
        id="top"
        ref={heroRef}
        className="relative overflow-hidden border-b border-[var(--grid-line)] px-6 pb-12 pt-8 md:px-10 md:pb-16 md:pt-12 desktop:px-14"
      >
        {/* Subtle drafting hairline background grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
            backgroundSize: '96px 96px',
          }}
        />

        <div className="relative mx-auto flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom)-88px)] max-w-[1280px] flex-col justify-between gap-10">
          {/* Top coordinates / studio origin strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--grid-line)] pb-4 text-xs text-[var(--ink-muted)]">
            <span dir="ltr" className="bidi-isolate tabular-nums">
              {copy.hero.coordinates}
            </span>
            <span>{copy.hero.founded}</span>
          </div>

          {/* Main editorial split composition */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Typographic lockup & CTAs */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-6">
              <div>
                <h1 className="text-balance text-[clamp(2.5rem,6vw,4.75rem)] font-medium leading-[1.06] tracking-tight text-[var(--ink-primary)]">
                  <span className="block">
                    {copy.hero.leftWord}{' '}
                    <span className="text-[var(--ink-secondary)]">
                      {copy.hero.rightWord}
                    </span>
                  </span>
                  <span className="mt-1 block">{copy.hero.revealLine}</span>
                </h1>

                <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[var(--ink-secondary)] md:text-base">
                  {copy.hero.intro}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#work"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap bg-[var(--btn-start-bg)] px-6 py-2.5 text-xs font-medium text-[var(--btn-start-ink)] transition-colors duration-200 hover:bg-[var(--btn-start-hover)]"
                >
                  <span>{copy.hero.primaryCta}</span>
                  <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href="/panel/auth"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] bg-[var(--bg-canvas)] px-6 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                >
                  <span>{copy.hero.secondaryCta}</span>
                </Link>
              </div>
            </div>

            {/* Motion-responsive architectural hero aperture */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--grid-line)] bg-[var(--bg-surface-elevated)] lg:aspect-[5/4]">
                <motion.div
                  style={
                    prefersReducedMotion
                      ? undefined
                      : { scale: heroImageScale, y: heroImageY }
                  }
                  className="h-full w-full"
                >
                  <StageImage
                    src="/images/projects/shiraz-courtyard-hero.jpg"
                    alt={copy.daylight.roomAlt}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* Bottom 3 architectural pillars + scroll cue */}
          <div className="flex flex-col justify-between gap-4 border-t border-[var(--grid-line)] pt-5 md:flex-row md:items-center">
            <div className="grid grid-cols-1 gap-2 text-xs text-[var(--ink-secondary)] sm:grid-cols-3 sm:gap-6">
              {copy.hero.captions.map((caption) => (
                <p key={caption} className="tabular-nums">
                  {caption}
                </p>
              ))}
            </div>
            <a
              href="#studio"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start whitespace-nowrap text-xs text-[var(--ink-muted)] transition-colors duration-200 hover:text-[var(--ink-primary)] md:self-auto"
            >
              <span>{copy.hero.scrollLabel}</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 / STUDIO MANIFESTO WITH INLINE MICRO-IMAGES
          ===================================================================== */}
      <section
        id="studio"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <p className="mb-8 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
            {copy.manifesto.index}
          </p>

          <p className="max-w-5xl text-[clamp(1.6rem,3.4vw,2.9rem)] font-normal leading-[1.4] tracking-tight text-[var(--ink-primary)]">
            <span>{copy.manifesto.part1} </span>
            <span className="mx-1.5 inline-block h-[0.95em] w-[1.85em] overflow-hidden border border-[var(--grid-line)] align-middle">
              <StageImage
                src="/images/projects/yazd-hero.jpg"
                alt={copy.manifesto.inlineImage1Alt}
                className="h-full w-full object-cover"
              />
            </span>
            <span> {copy.manifesto.part2} </span>
            <span className="mx-1.5 inline-block h-[0.95em] w-[1.85em] overflow-hidden border border-[var(--grid-line)] align-middle">
              <StageImage
                src="/images/projects/kashan-hero.jpg"
                alt={copy.manifesto.inlineImage2Alt}
                className="h-full w-full object-cover"
              />
            </span>
            <span> {copy.manifesto.part3}</span>
          </p>

          <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[var(--grid-line)] pt-8 md:grid-cols-12 md:items-center">
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] md:col-span-8">
              {copy.manifesto.footnote}
            </p>
            <div className="md:col-span-4 md:flex md:justify-end">
              <Link
                href={SITE_CONFIG.routes.about}
                className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
              >
                <span>{copy.manifesto.ctaLabel}</span>
                <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          03 / SELECTED WORK WITH LIVE HOVER PREVIEW
          ===================================================================== */}
      <section
        id="work"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.work.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.work.title}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-[var(--ink-secondary)]">
                {copy.work.subtitle}
              </p>
            </div>
            <Link
              href={SITE_CONFIG.routes.projects}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
            >
              <span>{copy.work.viewAllCta}</span>
              <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Project index rows */}
            <div className="divide-y divide-[var(--grid-line)] border-y border-[var(--grid-line)] lg:col-span-7">
              {SELECTED_PROJECTS.map((project, idx) => {
                const isActive = activeProject?.slug === project.slug;
                const title = getProjectLocalizedText(project.title, locale);
                const subtitle = getProjectLocalizedText(
                  project.subtitle,
                  locale
                );
                const locationText =
                  locale === 'en'
                    ? LOCATION_LABELS[project.location].en
                    : LOCATION_LABELS[project.location].fa;

                return (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    onMouseEnter={() => setHoveredProjectSlug(project.slug)}
                    onFocus={() => setHoveredProjectSlug(project.slug)}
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
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="text-base font-medium text-[var(--ink-primary)]">
                          {title}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-secondary)]">
                          {subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 self-end text-xs text-[var(--ink-muted)] sm:self-center">
                      <span>{locationText}</span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="bidi-isolate tabular-nums">
                        {project.areaSqm}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="bidi-isolate tabular-nums">
                        {project.year}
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

            {/* Live interactive preview frame */}
            <div className="lg:col-span-5">
              {activeProject ? (
                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="group relative flex h-full min-h-[340px] flex-col overflow-hidden border border-[var(--grid-line)] bg-[var(--bg-surface-elevated)]"
                >
                  <div className="relative flex-1 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeProject.slug}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, scale: 1.02 }
                        }
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                        transition={{
                          duration: 0.35,
                          ease: SITE_CONFIG.motion.ease,
                        }}
                        className="h-full w-full"
                      >
                        <StageImage
                          src={activeProject.heroImage}
                          alt={getProjectLocalizedText(
                            activeProject.heroAlt,
                            locale
                          )}
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 text-white">
                      <p className="text-xs text-white/75">
                        {locale === 'en'
                          ? LOCATION_LABELS[activeProject.location].en
                          : LOCATION_LABELS[activeProject.location].fa}{' '}
                        ·{' '}
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {activeProject.areaSqm}
                        </span>
                      </p>
                      <p className="mt-1 text-base font-medium">
                        {getProjectLocalizedText(activeProject.title, locale)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--grid-line)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--ink-muted)]">
                    <span>{copy.work.hoverHint}</span>
                    <DiagonalArrow
                      className="h-3.5 w-3.5 text-[var(--ink-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          04 / 3-CHAPTER ARCHITECTURAL PHILOSOPHY
          ===================================================================== */}
      <section
        id="story"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.story.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.story.eyebrow}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {copy.story.chapters.map((chapter, idx) => {
                const isSelected = idx === activeChapterIndex;
                return (
                  <button
                    key={chapter.index}
                    type="button"
                    onClick={() => setActiveChapterIndex(idx)}
                    aria-pressed={isSelected}
                    className={`min-h-[40px] whitespace-nowrap border border-[var(--grid-line)] px-4 py-2 text-xs transition-colors duration-200 ${
                      isSelected
                        ? 'bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span dir="ltr" className="bidi-isolate me-2 tabular-nums">
                      {chapter.index}
                    </span>
                    <span>{chapter.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeChapter ? (
            <div className="grid grid-cols-1 gap-8 border border-[var(--grid-line)] lg:grid-cols-12 lg:items-stretch">
              <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)] lg:col-span-7 lg:aspect-auto lg:min-h-[420px] lg:border-b-0 lg:border-e">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.image}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={{
                      duration: 0.4,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                    className="h-full w-full"
                  >
                    <StageImage
                      src={activeChapter.image}
                      alt={activeChapter.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex flex-col justify-between p-6 md:p-10 lg:col-span-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeChapter.index}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{
                      duration: 0.3,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                  >
                    <p className="text-xs text-[var(--ink-muted)]">
                      <span dir="ltr" className="bidi-isolate tabular-nums">
                        {activeChapter.index}
                      </span>{' '}
                      · {activeChapter.label}
                    </p>
                    <h3 className="mt-4 text-balance text-2xl font-medium leading-snug text-[var(--ink-primary)]">
                      {activeChapter.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {activeChapter.body}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 grid grid-cols-3 gap-2 border-t border-[var(--grid-line)] pt-5">
                  {copy.story.chapters.map((chapter, idx) => (
                    <button
                      key={chapter.index}
                      type="button"
                      onClick={() => setActiveChapterIndex(idx)}
                      className={`h-1.5 w-full transition-colors ${
                        idx === activeChapterIndex
                          ? 'bg-[var(--ink-primary)]'
                          : 'bg-[var(--grid-line)] hover:bg-[var(--ink-muted)]'
                      }`}
                      aria-label={`${chapter.index} ${chapter.label}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* =====================================================================
          05 / STUDIO EXPERTISE — 3-COLUMN STAGGERED VERTICAL CARDS
          ===================================================================== */}
      <section
        id="expertise"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-12 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.expertise.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.expertise.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
              {copy.expertise.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {copy.expertise.items.map((item, idx) => (
              <article
                key={item.id}
                className={`flex flex-col border border-[var(--grid-line)] bg-[var(--bg-canvas)] ${
                  idx === 1 ? 'md:mt-10' : idx === 2 ? 'md:mt-20' : ''
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)]">
                  <StageImage
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-medium text-[var(--ink-primary)]">
                      {item.title}
                    </h3>
                    <span
                      dir="ltr"
                      className="bidi-isolate text-xs tabular-nums text-[var(--ink-muted)]"
                    >
                      {item.index}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.description}
                  </p>
                  <ul className="mt-6 space-y-2 border-t border-[var(--grid-line)] pt-4 text-xs text-[var(--ink-primary)]">
                    {item.services.map((service) => (
                      <li key={service} className="flex items-baseline gap-2">
                        <span
                          aria-hidden="true"
                          className="text-[var(--ink-muted)]"
                        >
                          —
                        </span>
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          06 / CENTERED 3-LINE TYPOGRAPHIC REVEAL INTERLUDE
          ===================================================================== */}
      <section className="border-b border-[var(--grid-line)] px-6 py-20 md:px-10 md:py-28 desktop:px-14">
        <div className="mx-auto max-w-[1100px] text-center">
          {copy.interlude.lines.map((line, index) => (
            <motion.p
              key={line}
              initial={prefersReducedMotion ? false : { opacity: 0.25, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: SITE_CONFIG.motion.ease,
              }}
              className={`text-balance text-[clamp(2rem,5vw,4.25rem)] font-medium leading-[1.18] tracking-tight ${
                index === 1
                  ? 'text-[var(--ink-secondary)]'
                  : 'text-[var(--ink-primary)]'
              }`}
            >
              {line}
            </motion.p>
          ))}
        </div>
      </section>

      {/* =====================================================================
          07 / INTERACTIVE 06:00–21:00 DAYLIGHT STUDY
          ===================================================================== */}
      <section
        id="light"
        className="border-b border-[var(--grid-line)] px-6 py-16 md:px-10 md:py-24 desktop:px-14"
      >
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-10 grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="mb-3 text-xs tracking-[0.14em] text-[var(--ink-muted)] tabular-nums">
                {copy.daylight.index}
              </p>
              <h2 className="text-balance text-[clamp(1.75rem,3.2vw,2.75rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.daylight.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)] lg:col-span-5 lg:justify-self-end">
              {copy.daylight.subtitle}
            </p>
          </div>

          <div className="overflow-hidden border border-[var(--grid-line)]">
            {/* Simulated architectural room frame */}
            <div className="relative aspect-[16/9] max-h-[540px] w-full overflow-hidden bg-[var(--bg-surface-elevated)]">
              <StageImage
                src="/images/projects/shiraz-courtyard-1.jpg"
                alt={copy.daylight.roomAlt}
                className="h-full w-full object-cover transition-[filter] duration-300"
                style={{ filter: daylightVisuals.filter }}
              />

              {/* Directional solar wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: daylightVisuals.beamOpacity,
                  background: `linear-gradient(${daylightVisuals.beamAngle}deg, rgba(255, 241, 214, 0.72) 0%, rgba(255, 241, 214, 0.14) 42%, transparent 72%)`,
                  mixBlendMode: 'screen',
                }}
              />

              {/* Early morning cool atmosphere */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: daylightVisuals.dawnTint,
                  background:
                    'linear-gradient(180deg, rgba(72, 108, 158, 0.55) 0%, rgba(28, 42, 68, 0.35) 100%)',
                }}
              />

              {/* Evening warm interior wash */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: daylightVisuals.eveningGlow,
                  background:
                    'radial-gradient(circle at 50% 62%, rgba(242, 179, 98, 0.55) 0%, rgba(16, 18, 28, 0.72) 72%)',
                }}
              />

              {/* Giant tabular clock overlay with measured scrim */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-6 text-white md:flex-row md:items-end md:p-8">
                <p className="max-w-xl text-sm leading-relaxed text-white/90">
                  {activeHourCaption}
                </p>
                <p
                  dir="ltr"
                  className="bidi-isolate shrink-0 text-[clamp(2.25rem,5vw,4rem)] font-light leading-none tabular-nums tracking-tight text-white"
                >
                  {formattedHour}
                </p>
              </div>
            </div>

            {/* Interactive slider bar */}
            <div className="border-t border-[var(--grid-line)] bg-[var(--bg-canvas)] p-6 md:px-8">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>{copy.daylight.startHourLabel}</span>
                  <span
                    dir="ltr"
                    className="bidi-isolate font-medium text-[var(--ink-primary)]"
                  >
                    {formattedHour}
                  </span>
                  <span>{copy.daylight.endHourLabel}</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={21}
                  step={1}
                  value={daylightHour}
                  onChange={(event) =>
                    setDaylightHour(Number(event.target.value))
                  }
                  aria-label={copy.daylight.sliderLabel}
                  className="h-2 w-full cursor-pointer appearance-none bg-[var(--grid-line)] accent-[var(--ink-primary)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          08–12 / LOWER EDITORIAL SECTIONS
          ===================================================================== */}
      <HomeLowerSections copy={copy} locale={locale} direction={direction} />
    </div>
  );
}
