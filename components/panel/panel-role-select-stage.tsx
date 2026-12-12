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
import { PanelSkeletonBlock } from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

function RoleIcon({ role }: { readonly role: PanelRoleId }) {
  const iconClass = 'h-5 w-5 shrink-0 text-[var(--ink-primary)]';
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

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const backHref =
    state.completedRoles.length > 0
      ? PANEL_ROUTES.dashboard
      : PANEL_ROUTES.auth;

  useEffect(() => {
    if (isStoreReady && !state.isAuthenticated) {
      router.replace(PANEL_ROUTES.auth);
    }
  }, [isStoreReady, state.isAuthenticated, router]);

  useStickySubBar({
    id: 'panel-role-select',
    depth: 1,
    mobileOnly: false,
    ariaLabel: dict.common.back,
    content: (
      <div className="flex h-full w-full items-stretch justify-start">
        <Link
          href={backHref}
          className="flex items-center gap-2 border-e border-[var(--grid-line)] px-4 text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-hover)] desktop:px-5"
        >
          <BackIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{dict.common.back}</span>
        </Link>
      </div>
    ),
  });

  if (!isStoreReady) {
    return (
      <div
        data-panel-surface=""
        className="px-4 py-6 pt-[calc(var(--grid-subbar)+24px)] desktop:p-10 desktop:pt-[calc(var(--grid-subbar)+40px)]"
      >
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
    <div
      data-panel-surface=""
      className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full flex-col pt-[var(--grid-subbar)]"
    >
      {/* Editorial Intro Header: 32px Title + Multi-Role Description (No Eyebrow, No Gray Box) */}
      <header className="border-b border-[var(--grid-line)] px-4 py-6 text-start desktop:px-12 desktop:py-10">
        <div className="max-w-3xl space-y-3">
          <h1 className="text-[32px] font-light leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.45] rtl:tracking-normal">
            {dict.roleSelect.title}
          </h1>
          <p className="text-[14px] leading-[1.75] text-[var(--ink-secondary)]">
            {dict.roleSelect.multiRoleNote}
          </p>
        </div>
      </header>

      {/* Vertical Single-Column Stack of Role Rows (Inline Borderless Icon Beside Title, No Footer CTA) */}
      <div className="flex flex-1 flex-col divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
        {PANEL_ROLES.map((roleConfig) => {
          const copy = dict.roleSelect.roles[roleConfig.id];
          const isCompleted = state.completedRoles.includes(roleConfig.id);
          const hasDraft = Boolean(state.drafts[roleConfig.id]);

          return (
            <button
              key={roleConfig.id}
              type="button"
              onClick={() => handleSelectRole(roleConfig.id)}
              className={cn(
                'group flex w-full cursor-pointer flex-col gap-2.5 px-4 py-5 text-start transition-colors duration-200 desktop:px-12 desktop:py-6',
                'hover:bg-[var(--surface-hover)] focus-visible:bg-[var(--surface-hover)]'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <RoleIcon role={roleConfig.id} />
                  <h2 className="text-[18px] font-medium leading-[1.35] text-[var(--ink-primary)]">
                    {copy.title}
                  </h2>
                </div>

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

              <p className="max-w-3xl text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
                {copy.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
