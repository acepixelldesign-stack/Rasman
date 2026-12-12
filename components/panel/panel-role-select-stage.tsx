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
    ariaLabel: dict.roleSelect.title,
    content: (
      <div className="flex h-[var(--grid-subbar)] w-full items-stretch justify-start">
        <Link
          href={backHref}
          aria-label={dict.common.back}
          className="inline-flex h-full w-[var(--grid-cell)] shrink-0 items-center justify-center border-e border-[var(--grid-line)] text-[13px] font-medium whitespace-nowrap text-[var(--ink-primary)] transition-colors hover:bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)] desktop:w-auto desktop:gap-2 desktop:px-5"
        >
          <BackIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden desktop:inline">{dict.common.back}</span>
        </Link>
        <span className="flex min-w-0 flex-1 items-center truncate px-3.5 text-start text-[clamp(0.9375rem,3.6vw,1.0625rem)] font-medium text-[var(--ink-primary)] desktop:hidden">
          {dict.roleSelect.title}
        </span>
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
      {/* Editorial Intro Header: Desktop Title + Multi-Role Description */}
      <header className="border-b border-[var(--grid-line)] p-4 text-start desktop:p-8">
        <div className="max-w-3xl space-y-2.5">
          <h1 className="hidden desktop:block text-[clamp(1.5rem,2.6vw,2rem)] font-light leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.45] rtl:tracking-normal">
            {dict.roleSelect.title}
          </h1>
          <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)] desktop:text-[14px]">
            {dict.roleSelect.multiRoleNote}
          </p>
        </div>
      </header>

      {/* Vertical Single-Column Stack of Role Cards (Equal 4-Sided Padding, Mobile Meta Below Description, Light-Green Hover) */}
      <div className="flex flex-1 flex-col divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
        {PANEL_ROLES.map((roleConfig) => {
          const copy = dict.roleSelect.roles[roleConfig.id];
          const isCompleted = state.completedRoles.includes(roleConfig.id);
          const hasDraft = Boolean(state.drafts[roleConfig.id]);

          const metaContent = (
            <>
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
            </>
          );

          return (
            <button
              key={roleConfig.id}
              type="button"
              onClick={() => handleSelectRole(roleConfig.id)}
              className={cn(
                'group flex w-full cursor-pointer flex-col gap-2.5 p-4 text-start transition-colors duration-200 desktop:p-8',
                'hover:bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)]'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <RoleIcon role={roleConfig.id} />
                  <h2 className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium leading-[1.35] text-[var(--ink-primary)]">
                    {copy.title}
                  </h2>
                </div>

                {/* Desktop Meta Beside Title */}
                <div className="hidden items-center gap-2 text-[12px] text-[var(--ink-muted)] tabular-nums desktop:flex">
                  {metaContent}
                </div>
              </div>

              <p className="max-w-3xl text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
                {copy.description}
              </p>

              {/* Mobile Meta Below Description */}
              <div className="flex items-center gap-2 pt-1 text-[12px] text-[var(--ink-muted)] tabular-nums desktop:hidden">
                {metaContent}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
