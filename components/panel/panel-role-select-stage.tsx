'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Compass,
  Eye,
  GraduationCap,
  Landmark,
  MapPinned,
} from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import { useStickySubBar } from '@/components/frame/sticky-sub-bar-context';
import {
  PANEL_ROLES,
  PANEL_ROUTES,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  setActivePanelRole,
  usePanelStore,
} from '@/lib/panel/store/panel-store';
import { PanelGuidanceBox, PanelSkeletonBlock } from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

function RoleIcon({ role }: { readonly role: PanelRoleId }) {
  const iconClass = 'h-5 w-5 shrink-0';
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

export function PanelRoleSelectStage() {
  const { locale, isRtl } = useAppContext();
  const dict = getPanelDictionary(locale);
  const router = useRouter();
  const { state, isStoreReady } = usePanelStore();

  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  useEffect(() => {
    if (isStoreReady && !state.isAuthenticated) {
      router.replace(PANEL_ROUTES.auth);
    }
  }, [isStoreReady, state.isAuthenticated, router]);

  useStickySubBar({
    id: 'panel-role-select',
    depth: 1,
    mobileOnly: false,
    ariaLabel: dict.roleSelect.title,
    content: (
      <div className="flex h-full w-full items-stretch justify-between">
        <div className="flex min-w-0 items-center gap-3 px-4 desktop:px-6">
          <span className="truncate text-[13px] font-medium text-[var(--ink-primary)]">
            {dict.roleSelect.title}
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[var(--grid-line)] sm:block"
          />
          <span className="hidden truncate text-[12px] text-[var(--ink-muted)] sm:block">
            {dict.roleSelect.eyebrow}
          </span>
        </div>

        {state.completedRoles.length > 0 ? (
          <Link
            href={PANEL_ROUTES.dashboard}
            className="flex items-center gap-1.5 border-s border-[var(--grid-line)] px-4 text-[12px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{dict.roleSelect.backToDashboard}</span>
          </Link>
        ) : null}
      </div>
    ),
  });

  if (!isStoreReady) {
    return (
      <div className="p-6 pt-[calc(var(--grid-subbar)+24px)] desktop:p-10 desktop:pt-[calc(var(--grid-subbar)+40px)]">
        <PanelSkeletonBlock rows={3} />
      </div>
    );
  }

  const handleSelectRole = (role: PanelRoleId) => {
    const isCompleted = state.completedRoles.includes(role);
    if (isCompleted) {
      setActivePanelRole(role);
      router.push(PANEL_ROUTES.dashboard);
      return;
    }
    router.push(PANEL_ROUTES.onboardingStep(role, 1));
  };

  return (
    <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full flex-col pt-[var(--grid-subbar)]">
      {/* Editorial Intro Header */}
      <header className="border-b border-[var(--grid-line)] px-6 py-8 text-start desktop:px-12 desktop:py-10">
        <div className="flex flex-col gap-5 desktop:flex-row desktop:items-end desktop:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-[12px] font-medium text-[var(--ink-muted)]">
              {dict.roleSelect.eyebrow}
            </p>
            <h1 className="text-[clamp(1.6rem,2.8vw,2.35rem)] font-light leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.4] rtl:tracking-normal">
              {dict.roleSelect.title}
            </h1>
            <p className="text-[14px] leading-[1.7] text-[var(--ink-secondary)]">
              {dict.roleSelect.subtitle}
            </p>
          </div>
          <PanelGuidanceBox
            message={dict.roleSelect.multiRoleNote}
            className="max-w-md"
          />
        </div>
      </header>

      {/* 6 Architectural Grid Role Cards */}
      <div className="grid flex-1 grid-cols-1 divide-y divide-[var(--grid-line)] sm:grid-cols-2 sm:divide-y-0 desktop:grid-cols-3">
        {PANEL_ROLES.map((roleConfig) => {
          const copy = dict.roleSelect.roles[roleConfig.id];
          const isCompleted = state.completedRoles.includes(roleConfig.id);
          const hasDraft = Boolean(state.drafts[roleConfig.id]);

          const ctaText = isCompleted
            ? dict.roleSelect.openDashboardCta
            : hasDraft
              ? dict.roleSelect.continueDraftCta
              : dict.roleSelect.startRoleCta;

          return (
            <button
              key={roleConfig.id}
              type="button"
              onClick={() => handleSelectRole(roleConfig.id)}
              className={cn(
                'group flex cursor-pointer flex-col justify-between gap-8 border-b border-e border-[var(--grid-line)] p-6 text-start transition-colors duration-200 desktop:p-8',
                'hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)]'
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors">
                    <RoleIcon role={roleConfig.id} />
                  </span>

                  <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)] tabular-nums">
                    <span>
                      {roleConfig.steps.length} {dict.roleSelect.stepCountSuffix}
                    </span>
                    {isCompleted ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--brand-text-hover)]">
                          {dict.roleSelect.completedBadge}
                        </span>
                      </>
                    ) : hasDraft ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--ink-primary)]">
                          {dict.roleSelect.draftBadge}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-[18px] font-medium leading-[1.35] text-[var(--ink-primary)]">
                    {copy.title}
                  </h2>
                  <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
                    {copy.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--grid-line)] pt-4 text-[13px] font-medium text-[var(--ink-primary)]">
                <span>{ctaText}</span>
                <ForwardIcon
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
