'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import { getDirectionForLocale, SITE_CONFIG } from '@/lib/config/site';
import { getHomeDictionary } from '@/lib/data/home';
import {
  ARCHITECTURAL_PROJECTS,
  getProjectLocalizedText,
  type ProjectLocationId,
} from '@/lib/data/projects';
import { HomeLowerSections } from '@/components/home/home-lower-sections';
import { cn } from '@/lib/utils';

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

const SCROLL_VIEWPORT = { once: true, amount: 0.16 } as const;

type ManifestoToken =
  | { readonly kind: 'word'; readonly text: string }
  | { readonly kind: 'image'; readonly src: string; readonly alt: string };

function SectionCrosshairs() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7px] -start-[7px] z-[35] block h-[13px] w-[13px]"
      >
        <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
        <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[7px] -end-[7px] z-[35] block h-[13px] w-[13px]"
      >
        <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
        <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
      </span>
    </>
  );
}

function StageImage({
  src,
  alt,
  className,
  style,
  eager = false,
}: {
  readonly src: string;
  readonly alt: string;
  readonly className: string;
  readonly style?: React.CSSProperties;
  readonly eager?: boolean;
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
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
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
  const ForwardArrow = isRtl ? ArrowLeft : ArrowRight;

  const heroTitleWords = useMemo(
    () => copy.hero.title.trim().split(/\s+/).filter(Boolean),
    [copy.hero.title]
  );

  const heroSubtitleTokens = useMemo(() => {
    const splitSegment = (
      text: string,
      tone: 'default' | 'nature' | 'urban'
    ) =>
      text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ word, tone }));

    return [
      ...splitSegment(copy.hero.subtitlePrefix, 'default'),
      ...splitSegment(copy.hero.subtitleNature, 'nature'),
      ...splitSegment(copy.hero.subtitleConnector, 'default'),
      ...splitSegment(copy.hero.subtitleUrban, 'urban'),
      ...splitSegment(copy.hero.subtitleSuffix, 'default'),
    ];
  }, [copy.hero]);

  const manifestoTokens = useMemo<readonly ManifestoToken[]>(() => {
    const toWords = (text: string): ManifestoToken[] =>
      text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => ({ kind: 'word', text: word }));

    return [
      ...toWords(copy.manifesto.part1),
      {
        kind: 'image',
        src: '/images/projects/yazd-hero.jpg',
        alt: copy.manifesto.inlineImage1Alt,
      },
      ...toWords(copy.manifesto.part2),
      {
        kind: 'image',
        src: '/images/projects/kashan-hero.jpg',
        alt: copy.manifesto.inlineImage2Alt,
      },
      ...toWords(copy.manifesto.part3),
    ];
  }, [copy.manifesto]);

  const interludeDescriptionWords = useMemo(
    () => copy.interlude.description.trim().split(/\s+/).filter(Boolean),
    [copy.interlude.description]
  );

  const subtitleStartDelay = heroTitleWords.length * 0.075 + 0.1;
  const interludeDescStartDelay = copy.interlude.tokens.length * 0.075 + 0.18;

  return (
    <div className="w-full bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* =====================================================================
          01 / ARCHITECTURAL LANDSCAPE HERO (EXACT VIEWPORT HEIGHT)
          ===================================================================== */}
      <section
        id="top"
        className="relative flex h-[var(--section-h)] min-h-[520px] w-full flex-col justify-between border-b border-[var(--grid-line)] bg-[var(--bg-canvas)]"
      >
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] shrink-0 flex-col items-center px-4 pt-9 text-center md:px-10 md:pt-12 desktop:pt-[clamp(2rem,5vh,4rem)]">
          <h1 className="text-balance text-[clamp(1.45rem,4.6vw,3rem)] font-bold leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.45] rtl:tracking-normal">
            {heroTitleWords.map((word, idx) => (
              <span key={`${locale}-hero-title-${idx}`}>
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 10, filter: 'blur(6px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.44,
                    delay: prefersReducedMotion ? 0 : idx * 0.075,
                    ease: SITE_CONFIG.motion.ease,
                  }}
                  className="inline-block will-change-[opacity,transform,filter]"
                >
                  {word}
                </motion.span>
                {idx < heroTitleWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h1>

          <p className="mt-2.5 max-w-full whitespace-nowrap text-[clamp(0.64rem,2.6vw,1.12rem)] font-medium leading-[1.7] text-[var(--ink-secondary)] rtl:text-[clamp(0.75rem,3.3vw,1.18rem)]">
            {heroSubtitleTokens.map((token, idx) => (
              <span key={`${locale}-hero-sub-${idx}`}>
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 6, filter: 'blur(5px)' }
                  }
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.38,
                    delay: prefersReducedMotion
                      ? 0
                      : subtitleStartDelay + idx * 0.06,
                    ease: SITE_CONFIG.motion.ease,
                  }}
                  className={
                    token.tone === 'nature'
                      ? 'inline-block font-semibold text-[#62763a] will-change-[opacity,transform,filter] dark:text-[#98af63]'
                      : token.tone === 'urban'
                        ? 'inline-block font-semibold text-[#9c7349] will-change-[opacity,transform,filter] dark:text-[#c89d70]'
                        : 'inline-block will-change-[opacity,transform,filter]'
                  }
                >
                  {token.word}
                </motion.span>
                {idx < heroSubtitleTokens.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>

        <motion.div
          initial={
            prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }
          }
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.9,
            delay: prefersReducedMotion ? 0 : 0.12,
            ease: SITE_CONFIG.motion.ease,
          }}
          className="pointer-events-none relative z-0 -mt-2 flex min-h-0 w-full flex-1 items-end overflow-hidden select-none mix-blend-multiply dark:mix-blend-screen desktop:-mt-6"
        >
          <StageImage
            src="/assets/aistudio/Vector_sketch_of_mountain_archit__64edda9a_2K_8785c68e.jpg"
            alt={copy.hero.imageAlt}
            eager={true}
            className="block h-full w-full object-cover object-[15%_100%] contrast-[1.04] dark:invert dark:hue-rotate-180 dark:contrast-[1.06] md:object-contain md:object-bottom"
          />
        </motion.div>

        <SectionCrosshairs />
      </section>

      {/* =====================================================================
          02 / CENTERED STUDIO STATEMENT — WORD-BY-WORD REVEAL
          ===================================================================== */}
      <section
        id="studio"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px] text-center">
          <p className="mx-auto max-w-5xl text-[clamp(1.45rem,3vw,2.75rem)] font-normal leading-[1.5] tracking-tight text-[var(--ink-primary)] rtl:leading-[1.68] rtl:tracking-normal">
            {manifestoTokens.map((token, idx) => (
              <span key={`${locale}-manifesto-${idx}`}>
                {token.kind === 'image' ? (
                  <motion.span
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 10, scale: 0.92 }
                    }
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={SCROLL_VIEWPORT}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.45,
                      delay: prefersReducedMotion ? 0 : idx * 0.04,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                    className="mx-1.5 inline-block h-[0.95em] w-[1.85em] overflow-hidden border border-[var(--grid-line)] align-middle"
                  >
                    <StageImage
                      src={token.src}
                      alt={token.alt}
                      className="h-full w-full object-cover"
                    />
                  </motion.span>
                ) : (
                  <motion.span
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 12, filter: 'blur(4px)' }
                    }
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    viewport={SCROLL_VIEWPORT}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.42,
                      delay: prefersReducedMotion ? 0 : idx * 0.04,
                      ease: SITE_CONFIG.motion.ease,
                    }}
                    className="inline-block will-change-[opacity,transform,filter]"
                  >
                    {token.text}
                  </motion.span>
                )}
                {idx < manifestoTokens.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>

        <SectionCrosshairs />
      </section>

      {/* =====================================================================
          03 / SELECTED PROJECTS — FAQ-STYLE SPLIT WITH INLINE HOVER PREVIEW
          ===================================================================== */}
      <section
        id="work"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Start Column: Title, Description & Full-Radius CTA */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SCROLL_VIEWPORT}
              transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
              className="lg:col-span-4"
            >
              <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
                {copy.work.title}
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {copy.work.subtitle}
              </p>
              <div className="mt-5">
                <Link
                  href={SITE_CONFIG.routes.projects}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--grid-line)] px-5 py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                >
                  <span>{copy.work.viewAllCta}</span>
                  <ForwardArrow className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>

            {/* End Column: Full-Width Project Rows with Brand-Green Hover Title & Inline Image */}
            <div className="w-full divide-y divide-[var(--grid-line)] border-y border-[var(--grid-line)] lg:col-span-8">
              {SELECTED_PROJECTS.map((project, idx) => {
                const title = getProjectLocalizedText(project.title, locale);
                const subtitle = getProjectLocalizedText(
                  project.subtitle,
                  locale
                );
                const heroAlt = getProjectLocalizedText(project.heroAlt, locale);
                const locationText =
                  locale === 'en'
                    ? LOCATION_LABELS[project.location].en
                    : LOCATION_LABELS[project.location].fa;

                return (
                  <motion.div
                    key={project.slug}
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
                    <Link
                      href={`/projects/${project.slug}`}
                      className="group flex w-full flex-col justify-between gap-3 bg-transparent py-4 md:flex-row md:items-center md:gap-6 desktop:py-4"
                    >
                      {/* Start: Year + Project Title & Subtitle */}
                      <div className="flex min-w-0 flex-1 items-baseline gap-4 md:gap-6">
                        <span
                          dir="ltr"
                          className="bidi-isolate w-10 shrink-0 text-xs tabular-nums text-[var(--ink-muted)] md:text-sm"
                        >
                          {project.year}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-[clamp(1.08rem,1.75vw,1.5rem)] font-normal leading-[1.25] tracking-tight text-[var(--ink-primary)] transition-colors duration-200 group-hover:text-[var(--brand-primary)] group-focus-visible:text-[var(--brand-primary)]">
                            {title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs text-[var(--ink-muted)]">
                            {subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Middle-End: Inline Project Thumbnail Revealed on Hover / Focus */}
                      <div
                        aria-hidden="true"
                        className="relative hidden h-[60px] w-[116px] shrink-0 overflow-hidden bg-[var(--bg-surface-elevated)] opacity-0 scale-95 transition-all duration-300 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 md:block lg:h-[66px] lg:w-[128px]"
                      >
                        <StageImage
                          src={project.heroImage}
                          alt={heroAlt}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      {/* End: Location & Area Metadata */}
                      <div className="flex shrink-0 flex-row items-center justify-between gap-4 ps-14 md:min-w-[116px] md:flex-col md:items-end md:justify-center md:gap-1 md:ps-0 md:text-end">
                        <span className="text-xs font-normal text-[var(--ink-primary)] md:text-sm">
                          {locationText}
                        </span>
                        <span className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]"
                          />
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {project.areaSqm}
                          </span>
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        <SectionCrosshairs />
      </section>

      {/* =====================================================================
          04 / STUDIO EXPERTISE — 3-COLUMN STAGGERED CARDS FITTED TO VIEWPORT
          ===================================================================== */}
      <section
        id="expertise"
        className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SCROLL_VIEWPORT}
            transition={{ duration: 0.55, ease: SITE_CONFIG.motion.ease }}
            className="mb-7 max-w-2xl desktop:mb-8"
          >
            <h2 className="text-balance text-[clamp(1.6rem,2.7vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-[var(--ink-primary)]">
              {copy.expertise.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {copy.expertise.subtitle}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 desktop:gap-6">
            {copy.expertise.items.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SCROLL_VIEWPORT}
                transition={{
                  duration: 0.58,
                  delay: prefersReducedMotion ? 0 : idx * 0.11,
                  ease: SITE_CONFIG.motion.ease,
                }}
                className={cn(
                  'flex flex-col border border-[var(--grid-line)] bg-[var(--bg-canvas)]',
                  idx === 1 ? 'md:mt-4' : idx === 2 ? 'md:mt-8' : ''
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-surface-elevated)] desktop:aspect-auto desktop:h-[clamp(120px,calc(var(--section-h)*0.27),210px)]">
                  <StageImage
                    src={item.image}
                    alt={item.imageAlt}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-medium text-[var(--ink-primary)] desktop:text-lg">
                      {item.title}
                    </h3>
                    <span
                      dir="ltr"
                      className="bidi-isolate text-xs tabular-nums text-[var(--ink-muted)]"
                    >
                      {item.index}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {item.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-[var(--grid-line)] pt-3.5 text-xs text-[var(--ink-primary)]">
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
              </motion.article>
            ))}
          </div>
        </div>

        <SectionCrosshairs />
      </section>

      {/* =====================================================================
          05 / SINGLE-LINE TYPOGRAPHIC INTERLUDE WITH GREEN ACCENT WORDS
          ===================================================================== */}
      <section className="relative flex min-h-[var(--section-h)] w-full flex-col justify-center border-b border-[var(--grid-line)] px-4 py-14 md:px-10 desktop:h-[var(--section-h)] desktop:px-14 desktop:py-8">
        <div className="mx-auto w-full max-w-[1440px] text-center">
          <h2 className="text-[clamp(1.2rem,2.85vw,3rem)] font-medium leading-[1.35] tracking-tight text-[var(--ink-primary)] rtl:tracking-normal md:whitespace-nowrap">
            {copy.interlude.tokens.map((token, idx) => (
              <span key={`${locale}-interlude-${idx}`}>
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 14, filter: 'blur(5px)' }
                  }
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={SCROLL_VIEWPORT}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.45,
                    delay: prefersReducedMotion ? 0 : idx * 0.075,
                    ease: SITE_CONFIG.motion.ease,
                  }}
                  className={cn(
                    'inline-block will-change-[opacity,transform,filter]',
                    token.accent && 'text-[var(--brand-primary)]'
                  )}
                >
                  {token.text}
                </motion.span>
                {idx < copy.interlude.tokens.length - 1 ? ' ' : ''}
              </span>
            ))}
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-sm leading-[1.95] text-[var(--ink-secondary)] md:text-base">
            {interludeDescriptionWords.map((word, idx) => (
              <span key={`${locale}-interlude-desc-${idx}`}>
                <motion.span
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 8, filter: 'blur(4px)' }
                  }
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={SCROLL_VIEWPORT}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.36,
                    delay: prefersReducedMotion
                      ? 0
                      : interludeDescStartDelay + idx * 0.028,
                    ease: SITE_CONFIG.motion.ease,
                  }}
                  className="inline-block will-change-[opacity,transform,filter]"
                >
                  {word}
                </motion.span>
                {idx < interludeDescriptionWords.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>
        </div>

        <SectionCrosshairs />
      </section>

      {/* =====================================================================
          LOWER EDITORIAL SECTIONS
          ===================================================================== */}
      <HomeLowerSections copy={copy} locale={locale} direction={direction} />
    </div>
  );
}
