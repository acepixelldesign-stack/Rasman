'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { MdChevronLeft, MdChevronRight, MdClose } from 'react-icons/md';
import { SITE_CONFIG } from '@/lib/config/site';
import {
  getProjectLocalizedText,
  PROJECT_MEDIA_CATEGORIES,
  type CategorizedProjectMedia,
  type ProjectMediaCategoryId,
} from '@/lib/data/projects';
import { useAppContext } from '@/components/providers/app-provider';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
import { cn } from '@/lib/utils';

export type LightboxMediaTab = ProjectMediaCategoryId;

interface ProjectMediaLightboxProps {
  readonly isOpen: boolean;
  readonly initialCategory?: ProjectMediaCategoryId;
  readonly initialImageId?: string;
  readonly items: readonly CategorizedProjectMedia[];
  readonly onClose: () => void;
}

const WHEEL_COOLDOWN_MS = 280;
const WHEEL_THRESHOLD_PX = 14;
const SWIPE_OFFSET_PX = 44;
const SWIPE_VELOCITY_PX = 340;

/**
 * Fullscreen Categorized Architectural Media Lightbox:
 * - Bordered category chips with active white surface, horizontally scrollable on mobile
 * - Soft linear gradient fade beneath the Close button preventing chip collision
 * - Desktop mouse wheel photo stepping + mobile horizontal swipe/drag navigation
 * - Keyboard navigation (Escape, ArrowLeft/Right) and thumbnail filmstrip
 */
export function ProjectMediaLightbox({
  isOpen,
  initialCategory = 'all',
  initialImageId,
  items,
  onClose,
}: ProjectMediaLightboxProps) {
  const { locale, isRtl, dictionary } = useAppContext();
  const lastWheelStepRef = useRef<number>(0);

  const availableCategories = useMemo(() => {
    const present = new Set(items.map((item) => item.category));
    return PROJECT_MEDIA_CATEGORIES.filter(
      (cat) => cat === 'all' || present.has(cat)
    );
  }, [items]);

  const [activeCategory, setActiveCategory] = useState<ProjectMediaCategoryId>(
    () =>
      availableCategories.includes(initialCategory) ? initialCategory : 'all'
  );

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (!initialImageId) return 0;
    const initialList =
      initialCategory === 'all'
        ? items
        : items.filter((item) => item.category === initialCategory);
    const matchIndex = initialList.findIndex(
      (item) => item.id === initialImageId
    );
    return matchIndex >= 0 ? matchIndex : 0;
  });

  useBodyScrollLock(isOpen);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProjectMediaCategoryId, number> = {
      all: items.length,
      exterior: 0,
      interior: 0,
      details: 0,
      documents: 0,
    };
    for (const item of items) {
      counts[item.category] += 1;
    }
    return counts;
  }, [items]);

  const totalCount = filteredItems.length;
  const safeIndex =
    totalCount > 0 ? ((currentIndex % totalCount) + totalCount) % totalCount : 0;
  const activeItem = filteredItems[safeIndex];

  const handleStep = useCallback(
    (delta: number) => {
      if (totalCount <= 1) return;
      setCurrentIndex((prev) => (prev + delta + totalCount) % totalCount);
    },
    [totalCount]
  );

  const handleCategoryChange = (nextCategory: ProjectMediaCategoryId) => {
    if (nextCategory === activeCategory) return;
    setActiveCategory(nextCategory);
    setCurrentIndex(0);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        handleStep(isRtl ? -1 : 1);
      } else if (event.key === 'ArrowLeft') {
        handleStep(isRtl ? 1 : -1);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isRtl, handleStep, onClose]);

  const handleWheel = useCallback(
    (event: ReactWheelEvent<HTMLDivElement>) => {
      if (totalCount <= 1) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest('[data-lightbox-scroll-list]')
      ) {
        return;
      }

      const dominantDelta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX)
          ? event.deltaY
          : isRtl
            ? -event.deltaX
            : event.deltaX;

      if (Math.abs(dominantDelta) < WHEEL_THRESHOLD_PX) return;

      const now = performance.now();
      if (now - lastWheelStepRef.current < WHEEL_COOLDOWN_MS) return;
      lastWheelStepRef.current = now;

      handleStep(dominantDelta > 0 ? 1 : -1);
    },
    [handleStep, isRtl, totalCount]
  );

  const handleStageDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (totalCount <= 1) return;
      const absOffset = Math.abs(info.offset.x);
      const absVelocity = Math.abs(info.velocity.x);
      if (absOffset < SWIPE_OFFSET_PX && absVelocity < SWIPE_VELOCITY_PX) {
        return;
      }
      const draggedLeft = info.offset.x < 0;
      const stepDelta = isRtl
        ? draggedLeft
          ? -1
          : 1
        : draggedLeft
          ? 1
          : -1;
      handleStep(stepDelta);
    },
    [handleStep, isRtl, totalCount]
  );

  return (
    <AnimatePresence>
      {isOpen && activeItem && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={dictionary.projects.detail.lightbox.dialogAriaLabel}
          data-smooth-prevent=""
          onWheel={handleWheel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: SITE_CONFIG.motion.fastDuration,
            ease: SITE_CONFIG.motion.ease,
          }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/92 p-4 text-white backdrop-blur-md desktop:p-8"
        >
          {/* Backdrop Click Layer */}
          <button
            type="button"
            aria-label={dictionary.projects.detail.lightbox.closeAriaLabel}
            onClick={onClose}
            className="fixed inset-0 cursor-default"
          />

          {/* Top Bar: Counter | Scrollable Bordered Chips with Soft Close-Button Fade | Close */}
          <div className="relative z-10 flex w-full items-center justify-between gap-3">
            <span
              dir="ltr"
              className="bidi-isolate hidden min-w-[64px] shrink-0 text-[12px] font-medium tracking-[0.06em] text-white/65 tabular-nums desktop:inline-block"
            >
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(totalCount).padStart(2, '0')}
            </span>

            {/* Bordered Category Chips (Horizontally Scrollable on Mobile, Centered on Desktop) */}
            <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
              <div
                data-lightbox-scroll-list=""
                data-scroll-lock-allow=""
                className="no-scrollbar flex w-full min-w-0 touch-pan-x justify-start overflow-x-auto pe-14 desktop:justify-center desktop:pe-0"
              >
                <div
                  role="tablist"
                  aria-label={
                    dictionary.projects.detail.lightbox.categoriesAriaLabel
                  }
                  className="inline-flex shrink-0 items-center gap-2 py-0.5"
                >
                  {availableCategories.map((category) => {
                    const isSelected = activeCategory === category;
                    const count = categoryCounts[category];
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleCategoryChange(category)}
                        className={cn(
                          'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 text-[12px] leading-none font-medium whitespace-nowrap transition-colors duration-200',
                          isSelected
                            ? 'border-white bg-white text-black'
                            : 'border-white/25 bg-transparent text-white/80 hover:border-white/55 hover:text-white'
                        )}
                      >
                        <span>
                          {dictionary.projects.detail.lightbox.tabs[category]}
                        </span>
                        <span
                          dir="ltr"
                          className={cn(
                            'bidi-isolate text-[11px] tabular-nums',
                            isSelected ? 'text-black/65' : 'text-white/50'
                          )}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Linear Gradient Fade Extending From Beneath Close Button Over Chips Edge */}
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-y-0 end-0 z-10 w-20',
                  isRtl
                    ? 'bg-gradient-to-r from-black via-black/80 to-transparent'
                    : 'bg-gradient-to-l from-black via-black/80 to-transparent'
                )}
              />

              {/* Close Button Sitting Cleanly Above Fade */}
              <div className="absolute end-0 z-20 flex shrink-0 items-center justify-end desktop:static desktop:ms-3 desktop:min-w-[64px]">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={
                    dictionary.projects.detail.lightbox.closeAriaLabel
                  }
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/75 text-white backdrop-blur-md transition-colors duration-250 hover:border-white/45 hover:bg-white/20 [transform:translateZ(0)]"
                >
                  <MdClose size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Center Stage Canvas + Side Navigation Buttons (Supports Horizontal Touch Swipe & Desktop Wheel) */}
          <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-4 desktop:px-16">
            {totalCount > 1 && (
              <button
                type="button"
                onClick={() => handleStep(isRtl ? 1 : -1)}
                aria-label={
                  isRtl
                    ? dictionary.projects.detail.lightbox.nextAriaLabel
                    : dictionary.projects.detail.lightbox.prevAriaLabel
                }
                className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/25 hover:text-white desktop:absolute desktop:start-2 desktop:inline-flex"
              >
                {isRtl ? (
                  <MdChevronRight size={24} aria-hidden="true" />
                ) : (
                  <MdChevronLeft size={24} aria-hidden="true" />
                )}
              </button>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeCategory}-${activeItem.id}`}
                drag={totalCount > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                dragDirectionLock={true}
                onDragEnd={handleStageDragEnd}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{
                  duration: SITE_CONFIG.motion.fastDuration,
                  ease: SITE_CONFIG.motion.ease,
                }}
                className="relative h-full max-h-[64dvh] w-full max-w-5xl cursor-grab overflow-hidden rounded-[4px] touch-pan-y select-none active:cursor-grabbing"
              >
                <Image
                  src={activeItem.image}
                  alt={getProjectLocalizedText(activeItem.alt, locale)}
                  fill
                  priority
                  draggable={false}
                  sizes="(max-width: 1024px) 95vw, 1024px"
                  referrerPolicy="no-referrer"
                  className="pointer-events-none object-contain select-none"
                />
              </motion.div>
            </AnimatePresence>

            {totalCount > 1 && (
              <button
                type="button"
                onClick={() => handleStep(isRtl ? -1 : 1)}
                aria-label={
                  isRtl
                    ? dictionary.projects.detail.lightbox.prevAriaLabel
                    : dictionary.projects.detail.lightbox.nextAriaLabel
                }
                className="hidden h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/25 hover:text-white desktop:absolute desktop:end-2 desktop:inline-flex"
              >
                {isRtl ? (
                  <MdChevronLeft size={24} aria-hidden="true" />
                ) : (
                  <MdChevronRight size={24} aria-hidden="true" />
                )}
              </button>
            )}
          </div>

          {/* Bottom Bar: Category Tag + Caption + Thumbnail Filmstrip + Mobile Controls */}
          <div className="relative z-10 flex w-full flex-col items-center gap-3 pb-1">
            <div className="flex max-w-2xl flex-wrap items-center justify-center gap-2 text-center">
              <span className="rounded-[4px] bg-white/12 px-2 py-0.5 text-[11px] font-medium text-white/85">
                {dictionary.projects.detail.lightbox.tabs[activeItem.category]}
              </span>
              <p className="text-[12px] leading-[1.6] text-white/75 desktop:text-[13px]">
                {getProjectLocalizedText(activeItem.caption, locale)}
              </p>
            </div>

            <div className="flex w-full max-w-3xl items-center justify-center gap-3">
              {totalCount > 1 && (
                <button
                  type="button"
                  onClick={() => handleStep(isRtl ? 1 : -1)}
                  aria-label={
                    isRtl
                      ? dictionary.projects.detail.lightbox.nextAriaLabel
                      : dictionary.projects.detail.lightbox.prevAriaLabel
                  }
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-200 hover:bg-white/25 hover:text-white desktop:hidden"
                >
                  {isRtl ? (
                    <MdChevronRight size={20} aria-hidden="true" />
                  ) : (
                    <MdChevronLeft size={20} aria-hidden="true" />
                  )}
                </button>
              )}

              {/* Categorized Thumbnail Strip */}
              <div
                data-lightbox-scroll-list=""
                data-scroll-lock-allow=""
                className="no-scrollbar flex max-w-full touch-pan-x items-center gap-2 overflow-x-auto px-1 py-1"
              >
                {filteredItems.map((item, index) => {
                  const isActiveThumb = index === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIndex(index)}
                      aria-label={getProjectLocalizedText(item.alt, locale)}
                      aria-current={isActiveThumb ? 'true' : undefined}
                      className={cn(
                        'relative h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[4px] transition-all duration-200 desktop:h-12 desktop:w-20',
                        isActiveThumb
                          ? 'opacity-100 ring-2 ring-white'
                          : 'opacity-45 hover:opacity-80'
                      )}
                    >
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="80px"
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              {totalCount > 1 && (
                <button
                  type="button"
                  onClick={() => handleStep(isRtl ? -1 : 1)}
                  aria-label={
                    isRtl
                      ? dictionary.projects.detail.lightbox.prevAriaLabel
                      : dictionary.projects.detail.lightbox.nextAriaLabel
                  }
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-colors duration-200 hover:bg-white/25 hover:text-white desktop:hidden"
                >
                  {isRtl ? (
                    <MdChevronLeft size={20} aria-hidden="true" />
                  ) : (
                    <MdChevronRight size={20} aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
