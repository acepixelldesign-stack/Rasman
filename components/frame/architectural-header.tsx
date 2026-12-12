'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/config/site';
import { PANEL_ROUTES } from '@/lib/panel/config/roles';
import { useAppContext } from '@/components/providers/app-provider';
import { usePanelStore } from '@/lib/panel/store/panel-store';
import { RasmanWordmark } from '@/components/brand/rasman-wordmark';
import { LanguageSwitcher } from '@/components/frame/language-switcher';
import { ThemeToggle } from '@/components/frame/theme-toggle';
import { cn } from '@/lib/utils';

interface ArchitecturalHeaderProps {
  readonly isMenuOpen: boolean;
  readonly onToggleMenu: () => void;
  readonly menuId: string;
  readonly isSearchOpen: boolean;
  readonly onToggleSearch: () => void;
}

/**
 * 48px (desktop) / 40px (mobile) glassmorphic architectural top header.
 * - On website pages: always shows hamburger menu, search, language, theme, and "Start Project" (or "View Panel" when signed in)
 * - Inside `/panel` while signed in: hides desktop hamburger, mobile search, and CTA button; keeps mobile hamburger to open panel sidebar
 */
export function ArchitecturalHeader({
  isMenuOpen,
  onToggleMenu,
  menuId,
  isSearchOpen,
  onToggleSearch,
}: ArchitecturalHeaderProps) {
  const pathname = usePathname();
  const { dictionary, userProfile } = useAppContext();
  const { state: panelState } = usePanelStore();
  const isSignedIn = Boolean(userProfile) || panelState.isAuthenticated;
  const isPanelRoute =
    pathname === PANEL_ROUTES.root || pathname.startsWith(`${PANEL_ROUTES.root}/`);
  const isPanelAuthRoute =
    pathname === PANEL_ROUTES.auth || pathname === PANEL_ROUTES.root;
  const isPanelWorkspaceHeader = isSignedIn && isPanelRoute && !isPanelAuthRoute;

  const ctaLabel = isSignedIn
    ? dictionary.header.viewPanelLabel
    : dictionary.header.panelAuthLabel;
  const ctaHref = isSignedIn
    ? panelState.completedRoles.length > 0
      ? PANEL_ROUTES.dashboard
      : PANEL_ROUTES.roleSelect
    : SITE_CONFIG.routes.panel;

  const menuAriaLabel = isMenuOpen
    ? dictionary.header.closeMenuLabel
    : dictionary.header.openMenuLabel;

  return (
    <header
      aria-label={dictionary.header.primaryNavAriaLabel}
      className={cn(
        'fixed top-0 inset-x-0 z-40 h-[var(--grid-header)]',
        'border-b border-[var(--grid-line)]',
        'bg-[var(--bg-header-glass)] backdrop-blur-md backdrop-saturate-150 [transform:translateZ(0)]',
        'transition-colors duration-500'
      )}
    >
      {/* Continuous 1px vertical grid hairlines aligned to the side rails */}
      <span
        aria-hidden="true"
        className="header-rail-divider-start pointer-events-none absolute inset-y-0 w-px bg-[var(--grid-line)]"
      />
      <span
        aria-hidden="true"
        className="header-rail-divider-end pointer-events-none absolute inset-y-0 w-px bg-[var(--grid-line)]"
      />

      <div
        className={cn(
          'flex h-full w-full items-stretch justify-between',
          'ps-[var(--grid-rail)] pe-[var(--grid-rail)]'
        )}
      >
        {isSearchOpen ? (
          /* Search Open Mode (Mobile & Desktop): Only logical-start Close X button (Right in FA/RTL, Left in EN/LTR) */
          <div className="flex h-full items-stretch">
            <button
              type="button"
              onClick={onToggleSearch}
              aria-expanded={true}
              aria-label={dictionary.header.closeSearchLabel}
              className="inline-flex h-full w-[var(--grid-cell)] shrink-0 cursor-pointer items-center justify-center border-e border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
            >
              <X className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            {/* Logical Start Zone: Clean Hamburger Button + Short Hairline Divider + RASMAN Wordmark */}
            <div className="flex h-full items-center">
              <button
                type="button"
                onClick={onToggleMenu}
                aria-expanded={isMenuOpen}
                aria-controls={menuId}
                aria-label={menuAriaLabel}
                className={cn(
                  'group inline-flex h-full shrink-0 cursor-pointer items-center justify-center',
                  'ps-3.5 pe-3 desktop:ps-4 desktop:pe-3.5',
                  isPanelWorkspaceHeader && 'desktop:hidden'
                )}
              >
                <span className="relative block h-[12px] w-[20px] desktop:h-[14px]">
                  {/* Short top bar aligned to logical start, outer edge flush with logo top */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute start-0 block h-[2px] origin-center rounded-full bg-[var(--ink-primary)]',
                      'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-70',
                      isMenuOpen
                        ? 'top-1/2 w-[18px] -translate-y-1/2 rotate-45'
                        : 'top-0 w-[11px] translate-y-0 rotate-0'
                    )}
                  />
                  {/* Long bottom bar, outer edge flush with logo bottom */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute start-0 block h-[2px] origin-center rounded-full bg-[var(--ink-primary)]',
                      'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-70',
                      isMenuOpen
                        ? 'top-1/2 w-[18px] -translate-y-1/2 -rotate-45'
                        : 'top-full w-[20px] -translate-y-full rotate-0'
                    )}
                  />
                </span>
              </button>

              <span
                aria-hidden="true"
                className={cn(
                  'h-3.5 w-px shrink-0 bg-[var(--grid-line)] desktop:h-4',
                  isPanelWorkspaceHeader && 'desktop:hidden'
                )}
              />

              <Link
                href="/"
                aria-label={dictionary.brand.homeAriaLabel}
                className={cn(
                  'inline-flex h-full items-center ps-3.5 pe-3 select-none text-[var(--ink-primary)] desktop:ps-4',
                  'transition-opacity duration-200 hover:opacity-75'
                )}
              >
                <RasmanWordmark label={dictionary.brand.logotype} />
              </Link>
            </div>

            {/* Logical End Zone: Square Search Cell (hidden inside panel) + Square Language Cell + Square Theme Cell + Flush Auth / View Panel CTA */}
            <div className="flex h-full items-stretch">
              {!isPanelWorkspaceHeader ? (
                <div className="flex h-full w-[var(--grid-cell)] shrink-0 items-center justify-center border-s border-[var(--grid-line)]">
                  <button
                    type="button"
                    onClick={onToggleSearch}
                    aria-expanded={isSearchOpen}
                    aria-label={dictionary.header.searchLabel}
                    className={cn(
                      'inline-flex h-full w-full cursor-pointer items-center justify-center',
                      'text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]'
                    )}
                  >
                    <Search className="h-[17px] w-[17px]" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
              <div className="flex h-full w-[var(--grid-cell)] shrink-0 items-center justify-center border-s border-[var(--grid-line)]">
                <LanguageSwitcher />
              </div>
              <div className="flex h-full w-[var(--grid-cell)] shrink-0 items-center justify-center border-s border-[var(--grid-line)]">
                <ThemeToggle />
              </div>
              {!isPanelWorkspaceHeader ? (
                <Link
                  href={ctaHref}
                  className={cn(
                    'rasman-panel-cta hidden desktop:inline-flex h-full min-w-[var(--header-cta-width)] shrink-0 items-center justify-center rounded-none border-s border-[var(--grid-line)] px-4',
                    'bg-[var(--btn-start-bg)] text-[12px] font-semibold leading-none whitespace-nowrap text-[var(--btn-start-ink)]',
                    'transition-colors duration-200 active:bg-[var(--btn-start-active)]'
                  )}
                >
                  {ctaLabel}
                </Link>
              ) : null}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
