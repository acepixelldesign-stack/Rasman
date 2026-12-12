'use client';

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, LogOut, Plus, User } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/config/site';
import { MOTION_EASE } from '@/lib/motion/system';
import { useAppContext } from '@/components/providers/app-provider';
import {
  PANEL_ROUTES,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  getDefaultSectionForRole,
  setActivePanelRole,
  setActiveWorkspaceSection,
  signOutPanel,
  usePanelStore,
  type WorkspaceSectionId,
} from '@/lib/panel/store/panel-store';
import {
  RoleSwitchIcon,
  getRoleNavItems,
} from '@/components/panel/dashboard/workspace-nav-config';
import {
  SUBMENU_LIST_VARIANTS,
  createSubmenuItemVariants,
} from '@/components/motion/architectural-motion';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
import { useSwipeUpDismiss } from '@/hooks/use-swipe-up-dismiss';
import { cn } from '@/lib/utils';

interface NavigationDrawerProps {
  readonly id: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onNavigate: () => void;
}

const MENU_EMBLEM_SRC = '/assets/rasman-sketch-emblem.png';

/**
 * Minimalist architectural navigation overlay framed cleanly inside the 4-sided grid:
 * - Guest state: 2.00s opening choreography with animated line-drawing dividers and Rasman sketch emblem
 * - Signed-in state (mobile): User Profile + Inline Role Switcher + Dashboard Menu List + Sign Out
 */
export function NavigationDrawer({
  id,
  isOpen,
  onClose,
  onNavigate,
}: NavigationDrawerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { dictionary, locale, isRtl, userProfile, signOut: clearAppSession } =
    useAppContext();
  const { state: panelState } = usePanelStore();
  const isSignedIn = Boolean(userProfile) || panelState.isAuthenticated;
  const isPanelRoute =
    pathname === PANEL_ROUTES.root || pathname.startsWith(`${PANEL_ROUTES.root}/`);
  const isPanelAuthRoute =
    pathname === PANEL_ROUTES.auth || pathname === PANEL_ROUTES.root;
  const showPanelSidebar = isSignedIn && isPanelRoute && !isPanelAuthRoute;
  const panelDict = useMemo(() => getPanelDictionary(locale), [locale]);
  const prefersReducedMotion = useReducedMotion();
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [roleAccordionOpen, setRoleAccordionOpen] = useState(false);
  const [lockedDesktopLogoHeight, setLockedDesktopLogoHeight] = useState<
    number | null
  >(null);
  const drawerRef = useRef<HTMLElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);
  const isProjectsOpenRef = useRef(isProjectsOpen);
  const projectsPanelId = useId();

  useEffect(() => {
    isProjectsOpenRef.current = isProjectsOpen;
  }, [isProjectsOpen]);

  useBodyScrollLock(isOpen);
  useSwipeUpDismiss(drawerRef, isOpen, onClose);

  const subItemVariants = useMemo(
    () => createSubmenuItemVariants(isRtl),
    [isRtl]
  );

  const availableRoles = useMemo<readonly PanelRoleId[]>(() => {
    const draftRoleIds = Object.keys(panelState.drafts) as PanelRoleId[];
    return Array.from(new Set([...panelState.completedRoles, ...draftRoleIds]));
  }, [panelState.completedRoles, panelState.drafts]);

  const activeRole: PanelRoleId =
    panelState.activeRole && availableRoles.includes(panelState.activeRole)
      ? panelState.activeRole
      : availableRoles[0] ?? 'client';

  const dashboardNavItems = useMemo(
    () => getRoleNavItems(activeRole, panelDict.workspace.nav),
    [activeRole, panelDict.workspace.nav]
  );

  const activeSection: WorkspaceSectionId =
    panelState.activeWorkspaceSection &&
    dashboardNavItems.some(
      (item) => item.id === panelState.activeWorkspaceSection
    )
      ? panelState.activeWorkspaceSection
      : getDefaultSectionForRole(activeRole);

  const unreadCount = useMemo(
    () =>
      panelState.notifications.filter(
        (n) => (n.role === 'all' || n.role === activeRole) && !n.read
      ).length,
    [panelState.notifications, activeRole]
  );

  // Measure desktop height from top of Home to bottom of Contact ONLY while Projects dropdown is collapsed
  useEffect(() => {
    if (!isOpen || showPanelSidebar || typeof window === 'undefined') return;

    const desktopMq = window.matchMedia(
      '(min-width: 768px) and (min-height: 520px) and (orientation: landscape)'
    );

    const measureCollapsedMenuHeight = () => {
      if (!desktopMq.matches || isProjectsOpenRef.current) return;
      const listEl = navListRef.current;
      if (!listEl) return;
      const fullHeight = Math.round(listEl.getBoundingClientRect().height);
      if (fullHeight > 80) {
        setLockedDesktopLogoHeight(fullHeight);
      }
    };

    const rafId = window.requestAnimationFrame(measureCollapsedMenuHeight);
    window.addEventListener('resize', measureCollapsedMenuHeight);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measureCollapsedMenuHeight);
    };
  }, [isOpen, showPanelSidebar]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectDashboardSection = (section: WorkspaceSectionId) => {
    setActiveWorkspaceSection(section);
    setRoleAccordionOpen(false);
    if (pathname !== PANEL_ROUTES.dashboard) {
      router.push(PANEL_ROUTES.dashboard);
    }
    onNavigate();
  };

  const handleSwitchRole = (role: PanelRoleId) => {
    setActivePanelRole(role);
    setRoleAccordionOpen(false);
    if (pathname !== PANEL_ROUTES.dashboard) {
      router.push(PANEL_ROUTES.dashboard);
    }
    onNavigate();
  };

  const handleSignOut = () => {
    setRoleAccordionOpen(false);
    signOutPanel();
    clearAppSession();
    onNavigate();
    router.replace(PANEL_ROUTES.auth);
  };

  const navItems = SITE_CONFIG.navigation;
  const itemCount = navItems.length;
  const lineOrigin = isRtl ? 'right center' : 'left center';
  const activeRoleTitle =
    availableRoles.length > 0
      ? panelDict.roleSelect.roles[activeRole].title
      : panelDict.roleSelect.title;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.nav
          ref={drawerRef}
          id={id}
          aria-label={
            showPanelSidebar
              ? panelDict.workspace.sidebarTitle
              : dictionary.navigation.navAriaLabel
          }
          data-smooth-prevent=""
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: prefersReducedMotion
              ? { duration: 0.01 }
              : {
                  duration: showPanelSidebar ? 0.28 : 0.48,
                  ease: MOTION_EASE.silk,
                },
          }}
          exit={{
            opacity: 0,
            transition: prefersReducedMotion
              ? { duration: 0.01 }
              : {
                  delay: showPanelSidebar ? 0 : 0.46,
                  duration: showPanelSidebar ? 0.22 : 0.54,
                  ease: MOTION_EASE.calm,
                },
          }}
          className={cn(
            'fixed z-[39] flex flex-col',
            'top-[var(--grid-header)] bottom-[var(--grid-bottom)]',
            'start-[var(--grid-rail)] end-[var(--grid-rail)]',
            'bg-[var(--bg-header-glass)] backdrop-blur-xl backdrop-saturate-150 [transform:translateZ(0)]',
            showPanelSidebar && 'desktop:hidden'
          )}
        >
          {showPanelSidebar ? (
            /* SIGNED-IN MOBILE DRAWER: User Profile + Inline Role Switcher + Dashboard Menu List */
            <div
              data-scroll-lock-allow=""
              className="flex min-h-0 flex-1 flex-col overflow-y-auto"
            >
              {/* User Profile & Collapsible Role Switcher */}
              <div className="border-b border-[var(--grid-line)] px-4 py-4 text-start">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      availableRoles.length > 0
                        ? handleSelectDashboardSection('accountInfo')
                        : (onNavigate(), router.push(PANEL_ROUTES.roleSelect))
                    }
                    aria-label={panelDict.workspace.accountInfo.avatarHeading}
                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--grid-line)] bg-[var(--surface-hover)] text-[var(--ink-primary)]"
                  >
                    {panelState.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={panelState.avatarUrl}
                        alt={
                          panelState.fullName ||
                          panelDict.workspace.sidebarTitle
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setRoleAccordionOpen((prev) => !prev)}
                    aria-expanded={roleAccordionOpen}
                    aria-label={panelDict.workspace.accountInfo.roleSwitcherAria}
                    className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-1 text-start"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                        {panelState.fullName ||
                          panelState.phone ||
                          panelState.email ||
                          panelDict.workspace.sidebarTitle}
                      </p>
                      <p className="truncate text-[12px] text-[var(--ink-muted)]">
                        {activeRoleTitle}
                      </p>
                    </div>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200',
                        roleAccordionOpen && 'rotate-180'
                      )}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {roleAccordionOpen ? (
                    <motion.div
                      key="mobile-drawer-role-accordion"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div
                        role="menu"
                        className="mt-3 space-y-1 border-t border-[var(--grid-line)] pt-3"
                      >
                        <div className="max-h-[min(38dvh,260px)] space-y-1 overflow-y-auto no-scrollbar">
                          {availableRoles.map((roleId) => {
                            const isActive = roleId === activeRole;
                            const isDraftOnly =
                              Boolean(panelState.drafts[roleId]) &&
                              !panelState.completedRoles.includes(roleId);
                            return (
                              <button
                                key={roleId}
                                type="button"
                                role="menuitem"
                                onClick={() => handleSwitchRole(roleId)}
                                className={cn(
                                  'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] px-3 text-start text-[13px] transition-colors',
                                  isActive
                                    ? 'bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-semibold text-[var(--brand-primary)]'
                                    : 'font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2.5">
                                  <RoleSwitchIcon
                                    role={roleId}
                                    className={
                                      isActive
                                        ? 'text-[var(--brand-primary)]'
                                        : 'text-[var(--ink-muted)]'
                                    }
                                  />
                                  <span className="truncate">
                                    {panelDict.roleSelect.roles[roleId].title}
                                  </span>
                                </span>
                                {isActive ? (
                                  <Check
                                    className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                                    aria-hidden="true"
                                  />
                                ) : isDraftOnly ? (
                                  <span className="shrink-0 text-[10px] font-medium text-[var(--ink-muted)]">
                                    {panelDict.roleSelect.draftBadge}
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>

                        <div className="border-t border-[var(--grid-line)] pt-1.5">
                          <Link
                            href={PANEL_ROUTES.roleSelect}
                            role="menuitem"
                            onClick={() => {
                              setRoleAccordionOpen(false);
                              onNavigate();
                            }}
                            className="flex h-10 w-full items-center gap-2.5 rounded-[4px] px-3 text-start text-[13px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)]"
                          >
                            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {panelDict.workspace.addNewRoleCta}
                            </span>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {/* Dashboard Section Menu List */}
              <div className="flex flex-1 flex-col gap-1 p-4">
                {availableRoles.length > 0 ? (
                  dashboardNavItems.map((item) => {
                    const active =
                      pathname === PANEL_ROUTES.dashboard &&
                      activeSection === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectDashboardSection(item.id)}
                        className={cn(
                          'flex h-11 w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-[4px] px-3 text-start text-[14px] transition-colors',
                          active
                            ? 'bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-semibold text-[var(--brand-primary)]'
                            : 'font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active
                                ? 'text-[var(--brand-primary)]'
                                : 'text-[var(--ink-muted)]'
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'notifications' && unreadCount > 0 ? (
                          <span
                            dir="ltr"
                            className={cn(
                              'bidi-isolate shrink-0 text-[12px] font-medium tabular-nums',
                              active
                                ? 'text-[var(--brand-primary)]'
                                : 'text-[var(--ink-primary)]'
                            )}
                          >
                            {unreadCount}
                          </span>
                        ) : null}
                      </button>
                    );
                  })
                ) : (
                  <Link
                    href={PANEL_ROUTES.roleSelect}
                    onClick={onNavigate}
                    className="flex h-11 w-full items-center gap-3 rounded-[4px] px-3 text-start text-[14px] font-medium text-[var(--brand-primary)] bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)]"
                  >
                    <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{panelDict.roleSelect.title}</span>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            /* GUEST SCROLLABLE SPLIT BODY */
            <div
              data-scroll-lock-allow=""
              className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-6 desktop:px-10 desktop:py-8"
            >
              <div className="flex w-full flex-col desktop:my-auto desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-12">
                {/* Rasman Hand-Sketch Emblem */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.96, filter: 'blur(10px)' }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: 'blur(0px)',
                    transition: prefersReducedMotion
                      ? { duration: 0.01 }
                      : {
                          delay: 0.35,
                          duration: 1.65,
                          ease: MOTION_EASE.silk,
                        },
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.01 } }
                      : {
                          opacity: 0,
                          scale: 0.98,
                          filter: 'blur(8px)',
                          transition: { duration: 0.55, ease: MOTION_EASE.calm },
                        }
                  }
                  className="order-1 flex shrink-0 items-center justify-center pb-6 desktop:order-2 desktop:flex-1 desktop:pb-0"
                >
                  <div
                    style={
                      lockedDesktopLogoHeight
                        ? ({
                            '--drawer-logo-desktop-h': `${lockedDesktopLogoHeight}px`,
                          } as CSSProperties)
                        : undefined
                    }
                    className="relative h-[144px] aspect-[949/1024] shrink-0 sm:h-[164px] desktop:h-[var(--drawer-logo-desktop-h,416px)] desktop:w-auto"
                  >
                    <Image
                      src={MENU_EMBLEM_SRC}
                      alt={dictionary.brand.logotype}
                      fill
                      priority
                      sizes="(max-width: 768px) 164px, 480px"
                      referrerPolicy="no-referrer"
                      className="rasman-emblem-invert object-contain object-center select-none dark:invert"
                    />
                  </div>
                </motion.div>

                {/* Divided Navigation Links */}
                <ul
                  ref={navListRef}
                  className="order-2 flex w-full flex-col desktop:order-1 desktop:max-w-[560px] desktop:flex-1"
                >
                  {navItems.map((item, idx) => {
                    const hasChildren = Boolean(
                      item.children && item.children.length > 0
                    );
                    const label = dictionary.navigation.items[item.id];
                    const isFirst = idx === 0;
                    const isLast = idx === itemCount - 1;

                    const ratio = itemCount > 1 ? idx / (itemCount - 1) : 0;
                    const reverseRatio = 1 - ratio;
                    const lineOpenDelay = 0.16 + ratio * 0.78;
                    const textOpenDelay = 0.32 + ratio * 0.88;
                    const exitDelay = reverseRatio * 0.24;

                    return (
                      <li
                        key={item.id}
                        className="relative w-full py-2.5 last:pb-0 desktop:py-3.5 desktop:first:pt-0 desktop:last:pb-0"
                      >
                        {isFirst && (
                          <motion.span
                            aria-hidden="true"
                            style={{ transformOrigin: lineOrigin }}
                            initial={
                              prefersReducedMotion
                                ? { scaleX: 1 }
                                : { scaleX: 0 }
                            }
                            animate={{
                              scaleX: 1,
                              transition: prefersReducedMotion
                                ? { duration: 0.01 }
                                : {
                                    delay: 0.12,
                                    duration: 0.68,
                                    ease: MOTION_EASE.silk,
                                  },
                            }}
                            exit={{
                              scaleX: 0,
                              transition: prefersReducedMotion
                                ? { duration: 0.01 }
                                : {
                                    delay: 0.24,
                                    duration: 0.42,
                                    ease: MOTION_EASE.calm,
                                  },
                            }}
                            className="pointer-events-none absolute inset-x-0 top-0 block h-px bg-[var(--grid-line)] desktop:hidden"
                          />
                        )}

                        <motion.div
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: -12 }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: prefersReducedMotion
                              ? { duration: 0.01 }
                              : {
                                  delay: textOpenDelay,
                                  duration: 0.8,
                                  ease: MOTION_EASE.silk,
                                },
                          }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0, transition: { duration: 0.01 } }
                              : {
                                  opacity: 0,
                                  y: -8,
                                  transition: {
                                    delay: exitDelay,
                                    duration: 0.42,
                                    ease: MOTION_EASE.calm,
                                  },
                                }
                          }
                        >
                          {hasChildren && item.children ? (
                            <div className="flex flex-col items-start">
                              <button
                                type="button"
                                aria-expanded={isProjectsOpen}
                                aria-controls={projectsPanelId}
                                onClick={() => setIsProjectsOpen((prev) => !prev)}
                                className={cn(
                                  'group inline-flex w-full cursor-pointer items-center justify-between gap-2.5 text-start',
                                  'text-[clamp(1.4rem,2.7vw,2.35rem)] font-light leading-[1.22] tracking-[-0.02em]',
                                  'rtl:leading-[1.4] rtl:tracking-normal',
                                  'text-[var(--ink-primary)] transition-colors duration-300',
                                  'hover:text-[var(--brand-text-hover)] focus-visible:text-[var(--brand-text-hover)]',
                                  isProjectsOpen && 'text-[var(--brand-text-hover)]'
                                )}
                              >
                                <span>{label}</span>
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                                    'text-[var(--ink-muted)] transition-transform duration-400',
                                    isProjectsOpen && 'rotate-180'
                                  )}
                                >
                                  <ChevronDown className="h-6 w-6" aria-hidden="true" />
                                </span>
                              </button>

                              <AnimatePresence initial={false}>
                                {isProjectsOpen && (
                                  <motion.div
                                    id={projectsPanelId}
                                    variants={SUBMENU_LIST_VARIANTS}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                    className="w-full overflow-hidden"
                                  >
                                    <ul className="mt-2 flex flex-col">
                                      {item.children.map((subItem) => (
                                        <motion.li
                                          key={subItem.id}
                                          variants={subItemVariants}
                                          className="py-1.5 desktop:py-2"
                                        >
                                          <Link
                                            href={subItem.href}
                                            prefetch={true}
                                            onClick={onNavigate}
                                            className={cn(
                                              'block w-full text-start',
                                              'text-[clamp(1.1rem,1.9vw,1.65rem)] font-light leading-[1.25] tracking-[-0.015em]',
                                              'rtl:leading-[1.45] rtl:tracking-normal',
                                              'text-[var(--ink-secondary)] transition-colors duration-300',
                                              'hover:text-[var(--brand-text-hover)] focus-visible:text-[var(--brand-text-hover)]'
                                            )}
                                          >
                                            {
                                              dictionary.navigation.subItems[
                                                subItem.id
                                              ]
                                            }
                                          </Link>
                                        </motion.li>
                                      ))}
                                    </ul>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          ) : (
                            <Link
                              href={item.href ?? '#'}
                              prefetch={true}
                              onClick={onNavigate}
                              className={cn(
                                'block w-full text-start',
                                'text-[clamp(1.4rem,2.7vw,2.35rem)] font-light leading-[1.22] tracking-[-0.02em]',
                                'rtl:leading-[1.4] rtl:tracking-normal',
                                'text-[var(--ink-primary)] transition-colors duration-300',
                                'hover:text-[var(--brand-text-hover)] focus-visible:text-[var(--brand-text-hover)]'
                              )}
                            >
                              {label}
                            </Link>
                          )}
                        </motion.div>

                        {!isLast && (
                          <motion.span
                            aria-hidden="true"
                            style={{ transformOrigin: lineOrigin }}
                            initial={
                              prefersReducedMotion
                                ? { scaleX: 1 }
                                : { scaleX: 0 }
                            }
                            animate={{
                              scaleX: 1,
                              transition: prefersReducedMotion
                                ? { duration: 0.01 }
                                : {
                                    delay: lineOpenDelay,
                                    duration: 0.72,
                                    ease: MOTION_EASE.silk,
                                  },
                            }}
                            exit={{
                              scaleX: 0,
                              transition: prefersReducedMotion
                                ? { duration: 0.01 }
                                : {
                                    delay: exitDelay,
                                    duration: 0.44,
                                    ease: MOTION_EASE.calm,
                                  },
                            }}
                            className="pointer-events-none absolute inset-x-0 bottom-0 block h-px bg-[var(--grid-line)]"
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}

          {/* Mobile-Only Bottom Docked Sticky Bar With '+' Crosshair Intersections */}
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
            }
            animate={{
              opacity: 1,
              y: 0,
              transition: prefersReducedMotion
                ? { duration: 0.01 }
                : {
                  delay: showPanelSidebar ? 0.08 : 1.28,
                  duration: showPanelSidebar ? 0.3 : 0.72,
                  ease: MOTION_EASE.silk,
                },
          }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.01 } }
              : {
                  opacity: 0,
                  y: 8,
                  transition: { duration: 0.25, ease: MOTION_EASE.calm },
                }
          }
          className="relative shrink-0 border-t border-[var(--grid-line)] bg-[var(--bg-header-glass)] backdrop-blur-xl desktop:hidden"
        >
          {/* Top-Start & Top-End Frame Rail Intersection '+' Crosshairs */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[7px] -start-[7px] z-[40] block h-[13px] w-[13px]"
          >
            <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
            <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[7px] -end-[7px] z-[40] block h-[13px] w-[13px]"
          >
            <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
            <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)] transition-colors duration-200" />
          </span>

          <div className="px-4 pt-3 pb-1">
            {showPanelSidebar ? (
              <button
                type="button"
                onClick={handleSignOut}
                className={cn(
                  'flex h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--grid-line)]',
                  'bg-transparent text-[13px] font-medium leading-none text-[var(--ink-secondary)]',
                  'transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{panelDict.workspace.signOutCta}</span>
              </button>
            ) : (
              <Link
                href={
                  isSignedIn
                    ? panelState.completedRoles.length > 0
                      ? PANEL_ROUTES.dashboard
                      : PANEL_ROUTES.roleSelect
                    : SITE_CONFIG.routes.panel
                }
                prefetch={true}
                onClick={onNavigate}
                className={cn(
                  'flex h-[40px] w-full items-center justify-center rounded-[4px]',
                  'bg-[var(--btn-start-bg)] text-[14px] font-medium leading-none text-[var(--btn-start-ink)]',
                  'transition-colors duration-200 hover:bg-[var(--btn-start-hover)] active:bg-[var(--btn-start-active)]'
                )}
              >
                {isSignedIn
                  ? dictionary.header.viewPanelLabel
                  : dictionary.header.panelAuthLabel}
              </Link>
            )}
          </div>

            {/* Mobile Drag-Up Handle to Dismiss Drawer */}
            <div
              data-swipe-handle=""
              aria-hidden="true"
              className="flex h-6 w-full shrink-0 cursor-grab touch-none select-none items-center justify-center pb-1 active:cursor-grabbing"
            >
              <span className="block h-[3px] w-9 rounded-full bg-[var(--grid-crosshair)]" />
            </div>
          </motion.div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

