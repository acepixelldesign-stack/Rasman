'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  LogOut,
  Plus,
  User,
} from 'lucide-react';
import { FramedSection } from '@/components/frame/framed-section';
import { useAppContext } from '@/components/providers/app-provider';
import {
  PANEL_ROUTES,
  getOnboardingStepPath,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import { pickText } from '@/lib/panel/mocks/panel-mocks';
import {
  getDefaultSectionForRole,
  markAllNotificationsRead,
  setActivePanelRole,
  setActiveWorkspaceSection,
  signOutPanel,
  usePanelStore,
  type WorkspaceSectionId,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_CARD_HOVER_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelSkeletonBlock,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import {
  RoleSwitchIcon,
  getRoleNavItems,
} from '@/components/panel/dashboard/workspace-nav-config';
import { AccountInfoView } from '@/components/panel/dashboard/account-info-view';
import {
  ClientDashboard,
  type ClientSectionId,
} from '@/components/panel/dashboard/client-dashboard';
import {
  LandownerDashboard,
  type LandownerSectionId,
} from '@/components/panel/dashboard/landowner-dashboard';
import {
  InvestorDashboard,
  type InvestorSectionId,
} from '@/components/panel/dashboard/investor-dashboard';
import {
  DesignerDashboard,
  StudentDashboard,
  VisitorDashboard,
  type DesignerSectionId,
  type StudentSectionId,
  type VisitorSectionId,
} from '@/components/panel/dashboard/creative-dashboards';
import { cn } from '@/lib/utils';

export function PanelWorkspaceShell() {
  const router = useRouter();
  const { locale, signOut: clearAppSession } = useAppContext();
  const { state, isStoreReady } = usePanelStore();
  const dict = useMemo(() => getPanelDictionary(locale), [locale]);

  const availableRoles = useMemo<readonly PanelRoleId[]>(() => {
    const draftRoleIds = Object.keys(state.drafts) as PanelRoleId[];
    return Array.from(new Set([...state.completedRoles, ...draftRoleIds]));
  }, [state.completedRoles, state.drafts]);

  const activeRole: PanelRoleId =
    state.activeRole && availableRoles.includes(state.activeRole)
      ? state.activeRole
      : availableRoles[0] ?? 'client';

  const navItems = useMemo(
    () => getRoleNavItems(activeRole, dict.workspace.nav),
    [activeRole, dict.workspace.nav]
  );

  const [roleDrawerOpen, setRoleDrawerOpen] = useState(false);

  const activeSection: WorkspaceSectionId =
    state.activeWorkspaceSection &&
    navItems.some((item) => item.id === state.activeWorkspaceSection)
      ? state.activeWorkspaceSection
      : getDefaultSectionForRole(activeRole);

  /* Close inline role accordion on Escape */
  useEffect(() => {
    if (!roleDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRoleDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [roleDrawerOpen]);

  /* Guard unauthenticated or onboarding-incomplete sessions */
  useEffect(() => {
    if (!isStoreReady) return;
    if (!state.isAuthenticated) {
      router.replace(PANEL_ROUTES.auth);
      return;
    }
    if (availableRoles.length === 0) {
      router.replace(PANEL_ROUTES.roleSelect);
    }
  }, [isStoreReady, state.isAuthenticated, availableRoles.length, router]);

  const visibleNotifications = useMemo(
    () =>
      state.notifications.filter(
        (n) => n.role === 'all' || n.role === activeRole
      ),
    [state.notifications, activeRole]
  );

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  /* Incomplete questionnaire banner displays ONLY inside the corresponding role's panel */
  const hasActiveRoleDraft = Boolean(state.drafts[activeRole]);

  const handleSwitchRole = (role: PanelRoleId) => {
    setActivePanelRole(role);
    setRoleDrawerOpen(false);
  };

  const handleSignOut = () => {
    signOutPanel();
    clearAppSession();
    router.replace(PANEL_ROUTES.auth);
  };

  if (
    !isStoreReady ||
    !state.isAuthenticated ||
    availableRoles.length === 0
  ) {
    return (
      <FramedSection>
        <div
          data-panel-surface=""
          className="mx-auto max-w-5xl px-4 py-10 desktop:px-6 desktop:py-12"
        >
          <PanelSkeletonBlock rows={4} />
        </div>
      </FramedSection>
    );
  }

  const activeRoleTitle = dict.roleSelect.roles[activeRole].title;

  return (
    <FramedSection>
      <div
        data-panel-surface=""
        className="relative min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full"
      >
        {/* FIXED DESKTOP ARCHITECTURAL WORKSPACE SIDEBAR */}
        <aside
          aria-label={dict.workspace.sidebarTitle}
          className={cn(
            'hidden desktop:flex desktop:flex-col desktop:justify-between',
            'desktop:fixed desktop:top-[var(--grid-header)] desktop:bottom-[var(--grid-bottom)] desktop:start-[var(--grid-rail)] desktop:z-20 desktop:w-[268px]',
            'border-e border-[var(--grid-line)] bg-[var(--bg-canvas)]'
          )}
        >
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Fixed 84px Profile Identity Cell (Bottom Divider Pixel-Aligned with Every Tab Header) */}
            <div className="flex h-[84px] shrink-0 items-center border-b border-[var(--grid-line)] px-5 text-start">
              <div className="flex w-full items-center gap-3">
                {/* Circular Profile Avatar */}
                <button
                  type="button"
                  onClick={() => setActiveWorkspaceSection('accountInfo')}
                  aria-label={dict.workspace.accountInfo.avatarHeading}
                  className="group relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--grid-line)] bg-[var(--surface-hover)] text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
                >
                  {state.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={state.avatarUrl}
                      alt={state.fullName || dict.workspace.sidebarTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <Camera className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  </span>
                </button>

                {/* Name + Active Role Trigger */}
                <button
                  type="button"
                  onClick={() => setRoleDrawerOpen((prev) => !prev)}
                  aria-expanded={roleDrawerOpen}
                  aria-label={dict.workspace.accountInfo.roleSwitcherAria}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-1 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                      {state.fullName || dict.workspace.sidebarTitle}
                    </p>
                    <p className="truncate text-[12px] text-[var(--ink-muted)]">
                      {activeRoleTitle}
                    </p>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200',
                      roleDrawerOpen && 'rotate-180'
                    )}
                  />
                </button>
              </div>
            </div>

            {/* Inline Collapsible Role Accordion Directly Beneath the 84px Profile Divider */}
            <AnimatePresence initial={false}>
              {roleDrawerOpen ? (
                <motion.div
                  key="desktop-role-accordion-shell"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="shrink-0 overflow-hidden border-b border-[var(--grid-line)] px-4 py-3"
                >
                  <div role="menu" className="space-y-1">
                    {availableRoles.map((roleId) => {
                      const isActive = roleId === activeRole;
                      const isDraftOnly =
                        Boolean(state.drafts[roleId]) &&
                        !state.completedRoles.includes(roleId);
                      return (
                        <button
                          key={roleId}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSwitchRole(roleId)}
                          className={cn(
                            'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] px-2.5 text-start text-[12px] transition-colors',
                            isActive
                              ? 'bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-medium text-[var(--brand-primary)]'
                              : cn(
                                  'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                                  PANEL_CARD_HOVER_CLASS
                                )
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
                              {dict.roleSelect.roles[roleId].title}
                            </span>
                          </span>
                          {isActive ? (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]"
                              aria-hidden="true"
                            />
                          ) : isDraftOnly ? (
                            <span className="shrink-0 text-[10px] font-medium text-[var(--brand-primary)]">
                              {dict.roleSelect.draftBadge}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}

                    <div className="border-t border-[var(--grid-line)] pt-1.5">
                      <Link
                        href={PANEL_ROUTES.roleSelect}
                        role="menuitem"
                        onClick={() => setRoleDrawerOpen(false)}
                        className={cn(
                          'flex h-9 w-full items-center gap-2.5 rounded-[4px] px-2.5 text-start text-[12px] font-medium text-[var(--ink-primary)]',
                          PANEL_CARD_HOVER_CLASS
                        )}
                      >
                        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {dict.workspace.addNewRoleCta}
                        </span>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Sidebar Navigation List (Brand Green Active State + Light Green Hover + Sign Out Last) */}
            <nav
              aria-label={dict.workspace.sidebarTitle}
              className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-4 no-scrollbar"
            >
              {navItems.map((item) => {
                const active = activeSection === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveWorkspaceSection(item.id)}
                    className={cn(
                      'flex h-10 w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-[4px] px-3 text-start text-[13px] transition-colors',
                      active
                        ? 'bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-medium text-[var(--brand-primary)]'
                        : cn(
                            'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                            PANEL_CARD_HOVER_CLASS
                          )
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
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
                          'bidi-isolate shrink-0 text-[11px] font-medium tabular-nums',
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
              })}

              {/* Sign Out as the very last item in the sidebar */}
              <div className="mt-auto border-t border-[var(--grid-line)] pt-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={cn(
                    'flex h-10 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-[4px] px-3 text-start text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <LogOut
                    className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{dict.workspace.signOutCta}</span>
                </button>
              </div>
            </nav>
          </div>
        </aside>

        {/* MAIN WORKSPACE CONTENT AREA (Mobile offset for sticky tab subbar; Desktop offset for fixed sidebar) */}
        <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] min-w-0 flex-col bg-[var(--bg-canvas)] pt-[var(--grid-subbar)] desktop:ps-[268px] desktop:pt-0">
          {/* Partial-Draft Resume Banner: Shown ONLY Inside the Corresponding Role's Panel */}
          {hasActiveRoleDraft ? (
            <div className="flex flex-col justify-between gap-3 border-b border-[color-mix(in_srgb,var(--brand-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-4 text-start sm:flex-row sm:items-center desktop:px-8">
              <div className="space-y-0.5">
                <p className="text-[13px] font-medium text-[var(--ink-primary)]">
                  {dict.common.states.partialBannerTitle} — {activeRoleTitle}
                </p>
                <p className="text-[12px] text-[var(--ink-secondary)]">
                  {dict.common.states.partialBannerSubtitle}
                </p>
              </div>
              <Link
                href={getOnboardingStepPath(activeRole, 1)}
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] px-4 text-[12px] font-medium whitespace-nowrap text-[var(--brand-ink-on-primary)] transition-colors duration-200 hover:bg-[var(--brand-primary-hover)]"
              >
                {dict.common.states.partialResumeCta}
              </Link>
            </div>
          ) : null}

          {/* Account Info / Notifications / Active Role Dashboard */}
          {activeSection === 'accountInfo' ? (
            <AccountInfoView
              activeRole={activeRole}
              dict={dict}
              state={state}
            />
          ) : activeSection === 'notifications' ? (
            <section className="flex flex-col">
              {/* Mobile Sticky Subbar & Desktop 84px Header */}
              <PanelTabHeader
                stickyId="panel-notifications"
                title={dict.workspace.notificationsTitle}
                action={
                  unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className={PANEL_SECONDARY_BTN_CLASS}
                    >
                      <CheckCheck className="h-4 w-4" aria-hidden="true" />
                      <span>{dict.workspace.markAllRead}</span>
                    </button>
                  ) : undefined
                }
                mobileAction={
                  unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      aria-label={dict.workspace.markAllRead}
                      className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                    >
                      <CheckCheck className="h-[17px] w-[17px]" aria-hidden="true" />
                    </button>
                  ) : undefined
                }
              />

              {/* Non-Flush Padded Notifications List */}
              <div className="px-4 py-2 desktop:px-8 desktop:py-4">
                {visibleNotifications.length === 0 ? (
                  <div className="py-4">
                    <PanelEmptyBlock
                      title={dict.workspace.noNotifications}
                      subtitle={dict.common.states.emptySubtitle}
                    />
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                    {visibleNotifications.map((item) => {
                      const isUnread = !item.read;
                      return (
                        <article
                          key={item.id}
                          className={cn(
                            'flex flex-col justify-between gap-2 px-3 py-4 text-start sm:flex-row sm:items-start desktop:px-4 desktop:py-5',
                            PANEL_CARD_HOVER_CLASS
                          )}
                        >
                          <div className="space-y-1">
                            <h2
                              className={cn(
                                'text-[clamp(0.875rem,2vw,0.9375rem)] font-medium',
                                isUnread
                                  ? 'text-[var(--brand-primary)]'
                                  : 'text-[var(--ink-primary)]'
                              )}
                            >
                              {pickText(item.title, locale)}
                            </h2>
                            <p
                              className={cn(
                                'text-[13px] leading-[1.6]',
                                isUnread
                                  ? 'text-[var(--brand-primary)]'
                                  : 'text-[var(--ink-secondary)]'
                              )}
                            >
                              {pickText(item.body, locale)}
                            </p>
                          </div>
                          <span
                            dir="ltr"
                            className={cn(
                              'bidi-isolate shrink-0 text-[13px] tabular-nums',
                              isUnread
                                ? 'font-medium text-[var(--brand-primary)]'
                                : 'text-[var(--ink-muted)]'
                            )}
                          >
                            {item.timestamp}
                          </span>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          ) : activeRole === 'client' ? (
            <ClientDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as ClientSectionId}
              onNavigateSection={(sec) => {
                if (sec !== 'overview') setActiveWorkspaceSection(sec);
              }}
            />
          ) : activeRole === 'landowner' ? (
            <LandownerDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as LandownerSectionId}
            />
          ) : activeRole === 'investor' ? (
            <InvestorDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as InvestorSectionId}
            />
          ) : activeRole === 'designer' ? (
            <DesignerDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as DesignerSectionId}
            />
          ) : activeRole === 'student' ? (
            <StudentDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as StudentSectionId}
            />
          ) : (
            <VisitorDashboard
              locale={locale}
              dict={dict}
              state={state}
              activeSection={activeSection as VisitorSectionId}
            />
          )}
        </div>
      </div>
    </FramedSection>
  );
}

