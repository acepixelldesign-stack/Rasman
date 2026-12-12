'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight, Search, X } from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import type { Locale } from '@/lib/config/site';
import { ARCHITECTURAL_PROJECTS } from '@/lib/data/projects';
import { BLOG_POSTS } from '@/lib/data/blog';
import { PODCAST_SHOWS } from '@/lib/data/podcasts';
import { cn } from '@/lib/utils';

type SearchTabId = 'all' | 'projects' | 'magazine' | 'podcast';

interface SearchResultItem {
  readonly id: string;
  readonly kind: Exclude<SearchTabId, 'all'>;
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
  const [activeTab, setActiveTab] = useState<SearchTabId>('all');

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

      if (normalizedQuery) {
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
    }

    return {
      projects: projectItems,
      magazine: magazineItems,
      podcasts: podcastItems,
    };
  }, [normalizedQuery, locale, dictionary.projects, s.episodePrefix]);

  const totalCount = projects.length + magazine.length + podcasts.length;

  const visibleGroups = useMemo(() => {
    const groups: {
      readonly id: Exclude<SearchTabId, 'all'>;
      readonly heading: string;
      readonly items: readonly SearchResultItem[];
    }[] = [];

    if ((activeTab === 'all' || activeTab === 'projects') && projects.length > 0) {
      groups.push({ id: 'projects', heading: s.sections.projects, items: projects });
    }
    if ((activeTab === 'all' || activeTab === 'magazine') && magazine.length > 0) {
      groups.push({ id: 'magazine', heading: s.sections.magazine, items: magazine });
    }
    if ((activeTab === 'all' || activeTab === 'podcast') && podcasts.length > 0) {
      groups.push({ id: 'podcast', heading: s.sections.podcast, items: podcasts });
    }
    return groups;
  }, [activeTab, projects, magazine, podcasts, s.sections]);

  const tabCounts: Record<SearchTabId, number> = {
    all: totalCount,
    projects: projects.length,
    magazine: magazine.length,
    podcast: podcasts.length,
  };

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
            'fixed z-30 flex flex-col overflow-hidden',
            'top-[var(--grid-header)] bottom-[var(--grid-bottom)]',
            'start-[var(--grid-rail)] end-[var(--grid-rail)]',
            'bg-[var(--bg-canvas)] text-[var(--ink-primary)]'
          )}
        >
          {/* Swiss Architectural Top Bar + Oversized Search Input */}
          <div className="shrink-0 border-b border-[var(--grid-line)] px-6 pt-6 pb-5 desktop:px-12 desktop:pt-10 desktop:pb-7">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="text-[11px] font-medium tracking-[0.14em] text-[var(--ink-muted)] rtl:tracking-normal">
                {s.eyebrow}
              </span>
              <div className="flex items-center gap-3">
                <span
                  dir="ltr"
                  className="bidi-isolate hidden rounded-[4px] border border-[var(--grid-line)] px-2 py-0.5 text-[11px] tabular-nums text-[var(--ink-muted)] sm:inline-block"
                >
                  {s.escHint}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={s.closeLabel}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Oversized Swiss Typographic Input */}
            <div className="relative flex items-center gap-3 border-b border-[var(--ink-primary)] pb-3 desktop:gap-5 desktop:pb-4">
              <Search
                className="h-6 w-6 shrink-0 text-[var(--ink-muted)] desktop:h-8 desktop:w-8"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={s.placeholder}
                className={cn(
                  'w-full min-w-0 bg-transparent text-start font-light outline-none',
                  'text-[clamp(1.35rem,3.4vw,2.75rem)] leading-[1.2] tracking-[-0.02em] rtl:tracking-normal',
                  'text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]'
                )}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label={s.clearLabel}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--grid-line)] px-2.5 text-[12px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{s.clearLabel}</span>
                </button>
              ) : null}
            </div>

            {/* Category Filter Tabs & Suggested Terms */}
            <div className="mt-5 flex flex-col justify-between gap-4 desktop:flex-row desktop:items-center">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist">
                {(['all', 'projects', 'magazine', 'podcast'] as const).map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab)}
                      className={cn(
                        'inline-flex h-9 cursor-pointer items-center gap-2 rounded-[4px] border px-3.5 text-[12px] whitespace-nowrap transition-colors',
                        active
                          ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                          : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                      )}
                    >
                      <span>{s.tabs[tab]}</span>
                      <span
                        dir="ltr"
                        className="bidi-isolate text-[11px] tabular-nums opacity-75"
                      >
                        {tabCounts[tab]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="text-[var(--ink-muted)]">{s.suggestedHeading}:</span>
                {s.suggestedTerms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                      inputRef.current?.focus();
                    }}
                    className="cursor-pointer rounded-[4px] border border-[var(--grid-line)] px-2.5 py-1 text-[12px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--ink-primary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scrollable Archive Search Results */}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 desktop:px-12 desktop:py-8">
            {visibleGroups.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[4px] border border-dashed border-[var(--grid-line)] px-6 py-16 text-center">
                <p className="text-[16px] font-medium text-[var(--ink-primary)]">
                  {s.emptyTitle}
                </p>
                <p className="mt-2 max-w-md text-[13px] text-[var(--ink-muted)]">
                  {s.emptySubtitle}
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {visibleGroups.map((group) => (
                  <section key={group.id} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--grid-line)] pb-2.5">
                      <h2 className="text-[12px] font-medium tracking-[0.1em] text-[var(--ink-muted)] rtl:tracking-normal">
                        {group.heading}
                      </h2>
                      <span
                        dir="ltr"
                        className="bidi-isolate text-[12px] tabular-nums text-[var(--ink-muted)]"
                      >
                        {group.items.length} {s.resultsSuffix}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] desktop:grid-cols-2">
                      {group.items.slice(0, normalizedQuery ? 12 : 4).map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={onClose}
                          className="group flex items-center gap-4 bg-[var(--bg-canvas)] p-4 text-start transition-colors hover:bg-[var(--surface-hover)]"
                        >
                          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                              {item.title}
                            </p>
                            <p className="line-clamp-1 text-[12px] text-[var(--ink-secondary)]">
                              {item.subtitle}
                            </p>
                            <p className="truncate text-[11px] tabular-nums text-[var(--ink-muted)]">
                              {item.meta}
                            </p>
                          </div>

                          <CornerArrow
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]"
                          />
                        </Link>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
