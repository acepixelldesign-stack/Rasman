'use client';

import { useEffect, useMemo, useState, type ComponentType } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  Clock,
  Compass,
  Eye,
  FileBarChart2,
  FileCheck2,
  FileText,
  GraduationCap,
  Handshake,
  Landmark,
  Layers,
  LogOut,
  MapPin,
  MapPinned,
  Plus,
  TrendingUp,
  User,
  UserCog,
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
  markAllNotificationsRead,
  setActivePanelRole,
  signOutPanel,
  usePanelStore,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelSkeletonBlock,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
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

type WorkspaceSectionId =
  | Exclude<ClientSectionId, 'overview'>
  | Exclude<LandownerSectionId, 'overview'>
  | Exclude<InvestorSectionId, 'overview'>
  | Exclude<DesignerSectionId, 'overview'>
  | Exclude<StudentSectionId, 'overview'>
  | Exclude<VisitorSectionId, 'overview'>
  | 'accountInfo'
  | 'notifications';

interface NavEntry {
  readonly id: WorkspaceSectionId;
  readonly label: string;
  readonly icon: ComponentType<{
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }>;
}

function RoleSwitchIcon({
  role,
  className,
}: {
  readonly role: PanelRoleId;
  readonly className?: string;
}) {
  const iconClass = cn('h-4 w-4 shrink-0', className);
  switch (role) {
    case 'client':
      return <Building2 className={iconClass} aria-hidden="true" />;
    case 'landowner':
      return <MapPinned className={iconClass} aria-hidden="true" />;
    case 'investor':
      return <Landmark className={iconClass} aria-hidden="true" />;
    case 'designer':
      return <Compass className={iconClass} aria-hidden="true" />;
    case 'student':
      return <GraduationCap className={iconClass} aria-hidden="true" />;
    case 'visitor':
      return <Eye className={iconClass} aria-hidden="true" />;
  }
}

function getDefaultSectionForRole(role: PanelRoleId): WorkspaceSectionId {
  switch (role) {
    case 'client':
      return 'timeline';
    case 'landowner':
      return 'properties';
    case 'investor':
      return 'profile';
    case 'designer':
      return 'skillsMatrix';
    case 'student':
      return 'learningPath';
    case 'visitor':
      return 'savedLibrary';
  }
}

function getRoleNavItems(
  role: PanelRoleId,
  nav: ReturnType<typeof getPanelDictionary>['workspace']['nav']
): readonly NavEntry[] {
  const sharedTail: readonly NavEntry[] = [
    { id: 'notifications', label: nav.notifications, icon: Bell },
    { id: 'accountInfo', label: nav.accountInfo, icon: UserCog },
  ];

  switch (role) {
    case 'client':
      return [
        { id: 'timeline', label: nav.timeline, icon: Clock },
        { id: 'deliverables', label: nav.deliverables, icon: FileText },
        { id: 'virtualTour', label: nav.virtualTour, icon: Eye },
        { id: 'meetings', label: nav.meetings, icon: Calendar },
        ...sharedTail,
      ];
    case 'landowner':
      return [
        { id: 'properties', label: nav.properties, icon: Building2 },
        { id: 'legalDossier', label: nav.legalDossier, icon: FileCheck2 },
        { id: 'proposals', label: nav.proposals, icon: Handshake },
        ...sharedTail,
      ];
    case 'investor':
      return [
        { id: 'profile', label: nav.profile, icon: TrendingUp },
        { id: 'opportunities', label: nav.opportunities, icon: Compass },
        { id: 'feasibility', label: nav.feasibility, icon: FileBarChart2 },
        ...sharedTail,
      ];
    case 'designer':
      return [
        { id: 'skillsMatrix', label: nav.skillsMatrix, icon: Layers },
        { id: 'calls', label: nav.calls, icon: Briefcase },
        ...sharedTail,
      ];
    case 'student':
      return [
        { id: 'learningPath', label: nav.learningPath, icon: GraduationCap },
        { id: 'scientificVisits', label: nav.scientificVisits, icon: MapPin },
        ...sharedTail,
      ];
    case 'visitor':
      return [
        { id: 'savedLibrary', label: nav.savedLibrary, icon: Bookmark },
        { id: 'eventsCalendar', label: nav.eventsCalendar, icon: CalendarDays },
        ...sharedTail,
      ];
  }
}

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

  const [selectedSection, setSelectedSection] = useState<WorkspaceSectionId>(
    () => getDefaultSectionForRole(activeRole)
  );
  const [roleDrawerOpen, setRoleDrawerOpen] = useState(false);

  const activeSection: WorkspaceSectionId = navItems.some(
    (item) => item.id === selectedSection
  )
    ? selectedSection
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
    setSelectedSection(getDefaultSectionForRole(role));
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
        <div data-panel-surface="" className="mx-auto max-w-5xl px-4 py-10 desktop:px-6 desktop:py-12">
          <PanelSkeletonBlock rows={4} />
        </div>
      </FramedSection>
    );
  }

  const activeRoleTitle = dict.roleSelect.roles[activeRole].title;

  const renderInlineRoleAccordion = () => (
    <AnimatePresence initial={false}>
      {roleDrawerOpen ? (
        <motion.div
          key="inline-role-accordion"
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
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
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

            {availableRoles.length <= 1 ? (
              <p className="px-2.5 py-1 text-start text-[11px] text-[var(--ink-muted)]">
                {dict.workspace.accountInfo.noOtherRolesHint}
              </p>
            ) : null}

            <div className="border-t border-[var(--grid-line)] pt-1.5">
              <Link
                href={PANEL_ROUTES.roleSelect}
                role="menuitem"
                onClick={() => setRoleDrawerOpen(false)}
                className="flex h-9 w-full items-center gap-2.5 rounded-[4px] px-2.5 text-start text-[12px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)]"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{dict.workspace.addNewRoleCta}</span>
              </Link>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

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
                  onClick={() => setSelectedSection('accountInfo')}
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

                {/* Name + Active Role Trigger (No Gray Hover Fill) */}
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
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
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
                        className="flex h-9 w-full items-center gap-2.5 rounded-[4px] px-2.5 text-start text-[12px] font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)]"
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

            {/* Sidebar Navigation List (Brand Green Active State + Gray Hover + Sign Out Last) */}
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
                    onClick={() => setSelectedSection(item.id)}
                    className={cn(
                      'flex h-10 w-full shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-[4px] px-3 text-start text-[13px] transition-colors',
                      active
                        ? 'bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-medium text-[var(--brand-primary)]'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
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
                  className="flex h-10 w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-[4px] px-3 text-start text-[13px] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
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

        {/* MAIN WORKSPACE CONTENT AREA (offset for fixed desktop sidebar) */}
        <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] min-w-0 flex-col bg-[var(--bg-canvas)] desktop:ps-[268px]">
          {/* Mobile Compact Identity + Inline Collapsible Role Accordion + Horizontal Section Strip */}
          <div className="flex flex-col divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)] desktop:hidden">
            <div className="px-4 py-3 text-start">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedSection('accountInfo')}
                  aria-label={dict.workspace.accountInfo.avatarHeading}
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--grid-line)] bg-[var(--surface-hover)] text-[var(--ink-primary)]"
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
                </button>

                <button
                  type="button"
                  onClick={() => setRoleDrawerOpen((prev) => !prev)}
                  aria-expanded={roleDrawerOpen}
                  aria-label={dict.workspace.accountInfo.roleSwitcherAria}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-start"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
                      {state.fullName || dict.workspace.sidebarTitle}
                    </p>
                    <p className="truncate text-[11px] text-[var(--ink-muted)]">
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

              {renderInlineRoleAccordion()}
            </div>

            {/* Mobile Horizontal Navigation Tabs + Sign Out */}
            <nav
              aria-label={dict.workspace.sidebarTitle}
              className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 no-scrollbar"
            >
              {navItems.map((item) => {
                const active = activeSection === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSection(item.id)}
                    className={cn(
                      'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border px-2.5 text-[12px] whitespace-nowrap transition-colors',
                      active
                        ? 'border-[color-mix(in_srgb,var(--brand-primary)_35%,transparent)] bg-[color-mix(in_srgb,var(--brand-primary)_12%,transparent)] font-medium text-[var(--brand-primary)]'
                        : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[4px] border border-[var(--grid-line)] px-2.5 text-[12px] whitespace-nowrap text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{dict.workspace.signOutCta}</span>
              </button>
            </nav>
          </div>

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
              {/* Aligned 84px Header Matching Sidebar Profile Divider */}
              <PanelTabHeader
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
              />

              {/* Non-Flush Padded Notifications List (Left & Right Horizontal Breathing Padding) */}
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
                          className="flex flex-col justify-between gap-2 py-4 text-start sm:flex-row sm:items-start desktop:py-5"
                        >
                          <div className="space-y-1">
                            <h2
                              className={cn(
                                'text-[14px] font-medium',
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
                if (sec !== 'overview') setSelectedSection(sec);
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
