'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpLeft, ArrowUpRight, Search } from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import type { Locale } from '@/lib/config/site';
import { ARCHITECTURAL_PROJECTS } from '@/lib/data/projects';
import { BLOG_POSTS } from '@/lib/data/blog';
import { PODCAST_SHOWS } from '@/lib/data/podcasts';
import { cn } from '@/lib/utils';

type SearchCategoryId = 'projects' | 'magazine' | 'podcast';

const SEARCH_CATEGORIES: readonly SearchCategoryId[] = [
  'projects',
  'magazine',
  'podcast',
] as const;

interface SearchResultItem {
  readonly id: string;
  readonly kind: SearchCategoryId;
  readonly title: string;
  readonly subtitle: string;
  readonly meta: string;
  readonly href: string;
  readonly image: string;
  readonly imageAlt: string;
}

function pickLocalized(
  text: { readonly en: string; readonly fa: string; readonly ar?: string },
  locale: Locale
): string {
  return text[locale] ?? text.en;
}

function matchesQuery(
  haystack: readonly (string | undefined)[],
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  return haystack.some(
    (entry) => entry && entry.toLowerCase().includes(normalizedQuery)
  );
}

export function SwissSearchOverlay({
  isOpen,
  onClose,
}: {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}) {
  const { locale, isRtl, dictionary } = useAppContext();
  const prefersReducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<SearchCategoryId | null>(null);

  const s = dictionary.search;
  const CornerArrow = isRtl ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 180);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const normalizedQuery = query.trim().toLowerCase();

  const { projects, magazine, podcasts } = useMemo(() => {
    if (!normalizedQuery) {
      return {
        projects: [] as SearchResultItem[],
        magazine: [] as SearchResultItem[],
        podcasts: [] as SearchResultItem[],
      };
    }

    const projectItems: SearchResultItem[] = ARCHITECTURAL_PROJECTS.filter((p) =>
      matchesQuery(
        [
          p.title.en,
          p.title.fa,
          p.title.ar,
          p.subtitle.en,
          p.subtitle.fa,
          p.overview.en,
          p.overview.fa,
          p.location,
          p.type,
          p.year,
          p.leadArchitect.en,
          p.leadArchitect.fa,
          ...p.materials,
        ],
        normalizedQuery
      )
    ).map((p) => ({
      id: `prj-${p.slug}`,
      kind: 'projects',
      title: pickLocalized(p.title, locale),
      subtitle: pickLocalized(p.subtitle, locale),
      meta: `${dictionary.projects.locationOptions[p.location]} · ${p.year} · ${p.areaSqm} ${dictionary.projects.detail.sqmUnit}`,
      href: `/projects/${p.slug}`,
      image: p.heroImage,
      imageAlt: pickLocalized(p.heroAlt, locale),
    }));

    const magazineItems: SearchResultItem[] = BLOG_POSTS.filter((post) =>
      matchesQuery(
        [
          post.title.en,
          post.title.fa,
          post.title.ar,
          post.excerpt.en,
          post.excerpt.fa,
          post.author.name.en,
          post.author.name.fa,
          post.categoryId,
        ],
        normalizedQuery
      )
    ).map((post) => ({
      id: `mag-${post.slug}`,
      kind: 'magazine',
      title: pickLocalized(post.title, locale),
      subtitle: pickLocalized(post.excerpt, locale),
      meta: `${pickLocalized(post.author.name, locale)} · ${pickLocalized(post.fullDate, locale)}`,
      href: `/magazine/${post.slug}`,
      image: post.coverImage,
      imageAlt: pickLocalized(post.coverAlt, locale),
    }));

    const podcastItems: SearchResultItem[] = [];
    for (const show of PODCAST_SHOWS) {
      const showTitle = pickLocalized(show.title, locale);
      const showMatches = matchesQuery(
        [
          show.title.en,
          show.title.fa,
          show.subtitle.en,
          show.subtitle.fa,
          show.description.en,
          show.description.fa,
          show.speakers.en,
          show.speakers.fa,
          show.categoryId,
        ],
        normalizedQuery
      );

      if (showMatches) {
        podcastItems.push({
          id: `pod-show-${show.id}`,
          kind: 'podcast',
          title: showTitle,
          subtitle: pickLocalized(show.subtitle, locale),
          meta: `${pickLocalized(show.speakers, locale)} · ${show.totalDurationLabel}`,
          href: `/podcast?show=${encodeURIComponent(show.id)}`,
          image: show.coverImage,
          imageAlt: pickLocalized(show.coverAlt, locale),
        });
      }

      for (const ep of show.episodes) {
        if (
          matchesQuery(
            [ep.title.en, ep.title.fa, ep.episodeCode, show.title.en, show.title.fa],
            normalizedQuery
          )
        ) {
          podcastItems.push({
            id: `pod-ep-${show.id}-${ep.id}`,
            kind: 'podcast',
            title: `${s.episodePrefix} ${ep.episodeCode} — ${pickLocalized(ep.title, locale)}`,
            subtitle: showTitle,
            meta: `${ep.durationLabel} · ${ep.publishedAt}`,
            href: `/podcast?show=${encodeURIComponent(show.id)}&episode=${encodeURIComponent(ep.id)}`,
            image: show.coverImage,
            imageAlt: pickLocalized(show.coverAlt, locale),
          });
        }
      }
    }

    return {
      projects: projectItems,
      magazine: magazineItems,
      podcasts: podcastItems,
    };
  }, [normalizedQuery, locale, dictionary.projects, s.episodePrefix]);

  const itemsByCategory: Record<SearchCategoryId, readonly SearchResultItem[]> = {
    projects,
    magazine,
    podcast: podcasts,
  };

  // Auto-select first category with matches unless user explicitly picked a category chip
  const activeTab: SearchCategoryId =
    selectedTab ??
    (projects.length > 0
      ? 'projects'
      : magazine.length > 0
        ? 'magazine'
        : podcasts.length > 0
          ? 'podcast'
          : 'projects');

  const visibleItems = itemsByCategory[activeTab];

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={s.dialogAriaLabel}
          initial={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0.96 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'fixed z-[38] flex flex-col overflow-hidden',
            'top-[var(--grid-header)] bottom-[var(--grid-bottom)]',
            'start-[var(--grid-rail)] end-[var(--grid-rail)]',
            'bg-[var(--bg-canvas)] text-[var(--ink-primary)]'
          )}
        >
          {/* Swiss Typographic Search Bar (Symmetric Padding, Responsive 32px Placeholder, Category Chips Without "All") */}
          <div className="shrink-0 border-b border-[var(--grid-line)] p-4 desktop:p-12">
            <div className="relative flex items-center gap-3 border-b border-[var(--grid-line)] pb-3 desktop:gap-5 desktop:pb-4">
              <Search
                className="h-5 w-5 shrink-0 text-[var(--ink-muted)] desktop:h-7 desktop:w-7"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!e.target.value.trim()) {
                    setSelectedTab(null);
                  }
                }}
                placeholder={s.placeholder}
                className={cn(
                  'w-full min-w-0 bg-transparent text-start font-light outline-none',
                  'text-[clamp(1.375rem,4.8vw,2rem)] leading-[1.25] tracking-[-0.02em] placeholder:text-[clamp(1.375rem,4.8vw,2rem)] rtl:leading-[1.4] rtl:tracking-normal',
                  'text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
                  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden'
                )}
              />
            </div>

            {/* Full-Radius Category Chips (Projects / Magazine / Podcast — No "All" Chip) */}
            <div
              className="mt-4 flex flex-wrap items-center gap-2 desktop:mt-6"
              role="tablist"
            >
              {SEARCH_CATEGORIES.map((tab) => {
                const active = activeTab === tab;
                const count = itemsByCategory[tab].length;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTab(tab)}
                    className={cn(
                      'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-[12px] whitespace-nowrap transition-colors',
                      active
                        ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <span>{s.tabs[tab]}</span>
                    {normalizedQuery ? (
                      <span
                        dir="ltr"
                        className="bidi-isolate text-[11px] tabular-nums opacity-75"
                      >
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Search Results (Flat List Without Category Titles, Height-Matched Square Thumbnails) */}
          <div
            data-scroll-lock-allow=""
            className="min-h-0 flex-1 overflow-y-auto px-4 py-4 desktop:px-12 desktop:py-6"
          >
            {!normalizedQuery ? null : visibleItems.length === 0 ? (
              <div className="flex flex-col items-start py-10 text-start">
                <p className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium text-[var(--ink-primary)]">
                  {s.emptyTitle}
                </p>
                <p className="mt-2 max-w-md text-[13px] text-[var(--ink-muted)] desktop:text-[14px]">
                  {s.emptySubtitle}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {visibleItems.slice(0, 16).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onClose}
                    className="group flex items-center gap-4 py-4 text-start transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)] desktop:gap-5 desktop:py-5"
                  >
                    {/* Crisp 1:1 Square Thumbnail Matched to Content Container Height */}
                    <div className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[4px] bg-[var(--surface-hover)] desktop:h-[98px] desktop:w-[98px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        referrerPolicy="no-referrer"
                        className="block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex min-h-[84px] min-w-0 flex-1 flex-col justify-between py-0.5 desktop:min-h-[98px]">
                      <p className="truncate text-[clamp(0.95rem,2.2vw,1.125rem)] font-medium leading-[1.35] text-[var(--ink-primary)]">
                        {item.title}
                      </p>
                      <p className="line-clamp-2 text-[12.5px] leading-[1.55] text-[var(--ink-secondary)] desktop:text-[14px] desktop:leading-[1.6]">
                        {item.subtitle}
                      </p>
                      <p className="truncate text-[11px] tabular-nums text-[var(--ink-muted)] desktop:text-[12px]">
                        {item.meta}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center">
                      <CornerArrow
                        aria-hidden="true"
                        className="h-5 w-5 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
