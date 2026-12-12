'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import { useStickySubBar } from '@/components/frame/sticky-sub-bar-context';
import {
  PANEL_ROLE_MAP,
  PANEL_ROUTES,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  extractZodFieldErrors,
  getStepSchema,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  completeRoleOnboarding,
  getDefaultStepDraftValues,
  saveRoleDraft,
  usePanelStore,
} from '@/lib/panel/store/panel-store';
import {
  PanelAccordionGroup,
  PanelErrorBlock,
  PanelSkeletonBlock,
} from '@/components/panel/panel-ui';
import {
  DesignerStep1Fields,
  DesignerStep2Fields,
  StudentStep1Fields,
  StudentStep2Fields,
  VisitorStep1Fields,
} from '@/components/panel/onboarding/steps-creative';
import {
  ClientStep2Fields,
  ClientStep3Fields,
  CommercialStep1Fields,
  InvestorStep2Fields,
  InvestorStep3Fields,
  LandownerStep2Fields,
  LandownerStep3Fields,
} from '@/components/panel/onboarding/steps-commercial';
import { cn } from '@/lib/utils';

interface OnboardingWizardStageProps {
  readonly role: PanelRoleId;
  readonly stepNumber: number;
  readonly sectionScoped?: boolean;
}

export function OnboardingWizardStage({
  role,
  stepNumber,
  sectionScoped = false,
}: OnboardingWizardStageProps) {
  const { locale, isRtl } = useAppContext();
  const dict = getPanelDictionary(locale);
  const router = useRouter();
  const { state, isStoreReady } = usePanelStore();

  const roleConfig = PANEL_ROLE_MAP[role];
  const visibleSteps = useMemo(() => {
    if (!sectionScoped) return roleConfig.steps;
    if (role === 'client' || role === 'investor' || role === 'landowner') {
      return roleConfig.steps.filter((s) => s.stepNumber >= 2);
    }
    if (role === 'designer') {
      return roleConfig.steps.filter((s) => s.stepNumber === 2);
    }
    return roleConfig.steps;
  }, [sectionScoped, role, roleConfig.steps]);

  const matchedIndex = visibleSteps.findIndex((s) => s.stepNumber === stepNumber);
  const scopedIndex = matchedIndex >= 0 ? matchedIndex : 0;
  const scopedStepNumber = scopedIndex + 1;
  const scopedTotalSteps = visibleSteps.length;
  const stepTitles = dict.stepTitles[role];
  const isFinalStep = scopedIndex === visibleSteps.length - 1;
  const isEditingExistingRole = state.completedRoles.includes(role);
  const progressPercent = Math.round((scopedStepNumber / scopedTotalSteps) * 100);
  const scopeSuffix = sectionScoped ? '?scope=section' : '';

  const values = useMemo(
    () => getDefaultStepDraftValues(role, state),
    [role, state]
  );
  const [errors, setErrors] = useState<Record<string, ValidationErrorKey>>({});
  const [draftState, setDraftState] = useState<'idle' | 'saving' | 'saved'>(
    'idle'
  );

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;

  // Guard unauthenticated visitors and out-of-scope step numbers
  useEffect(() => {
    if (!isStoreReady) return;
    if (!state.isAuthenticated) {
      router.replace(PANEL_ROUTES.auth);
      return;
    }
    if (sectionScoped && matchedIndex === -1 && visibleSteps.length > 0) {
      router.replace(
        `${PANEL_ROUTES.onboardingStep(role, visibleSteps[0].stepNumber)}?scope=section`
      );
    }
  }, [
    isStoreReady,
    state.isAuthenticated,
    sectionScoped,
    matchedIndex,
    visibleSteps,
    role,
    router,
  ]);

  // Auto-save draft whenever any field changes
  const setField = useCallback(
    (key: string, value: unknown) => {
      setDraftState('saving');
      saveRoleDraft(role, { [key]: value });
      window.setTimeout(() => setDraftState('saved'), 180);
      setErrors((prev) => {
        if (!prev[key]) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    },
    [role]
  );

  const roleCopy = dict.roleSelect.roles[role];
  const currentStepTitle = stepTitles[stepNumber - 1] ?? '';

  // Rasman Architectural Subbar Stepper (directly beneath ArchitecturalHeader)
  useStickySubBar({
    id: `onboarding-${role}-step-${stepNumber}`,
    depth: 2,
    mobileOnly: false,
    ariaLabel: `${roleCopy.title} — ${currentStepTitle}`,
    content: (
      <nav
        aria-label={roleCopy.title}
        className="flex h-[var(--grid-subbar)] w-full items-stretch"
      >
        <div className="flex h-full min-w-0 flex-1 items-stretch">
          {visibleSteps.map((stepMeta, idx) => {
            const isActive = stepMeta.stepNumber === stepNumber;
            const isPast = idx < scopedIndex;
            const title = stepTitles[stepMeta.stepNumber - 1] ?? '';

            return (
              <button
                key={stepMeta.slug}
                type="button"
                disabled={!isPast && !isActive}
                onClick={() => {
                  if (isPast) {
                    saveRoleDraft(role, values);
                    router.push(
                      `${PANEL_ROUTES.onboardingStep(role, stepMeta.stepNumber)}${scopeSuffix}`
                    );
                  }
                }}
                aria-current={isActive ? 'step' : undefined}
                style={{
                  flexGrow: isActive ? 1 : 0,
                  flexShrink: isActive ? 1 : 0,
                  flexBasis: 'var(--grid-cell)',
                }}
                className={cn(
                  'relative flex h-full min-w-[var(--grid-cell)] items-center overflow-hidden border-e border-[var(--grid-line)]',
                  'transition-[flex-grow,background-color,color] duration-300',
                  isActive
                    ? 'justify-start gap-2.5 bg-transparent px-3.5 text-start text-[var(--ink-primary)] desktop:px-5'
                    : isPast
                      ? 'cursor-pointer justify-center px-0 text-center text-[var(--ink-primary)] hover:bg-[var(--surface-hover)]'
                      : 'cursor-default justify-center px-0 text-center text-[var(--ink-muted)]'
                )}
              >
                <span
                  dir="ltr"
                  className={cn(
                    'bidi-isolate shrink-0 text-[13px] leading-none tabular-nums',
                    isActive
                      ? 'font-medium text-[var(--brand-text-hover)]'
                      : 'font-normal'
                  )}
                >
                  {isPast ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </span>

                {isActive ? (
                  <span className="min-w-0 flex-1 truncate text-start text-[13px] font-medium leading-none text-[var(--ink-primary)]">
                    {roleCopy.shortTitle} · {title}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex h-full w-[var(--grid-cell)] shrink-0 items-center justify-center">
          <span
            dir="ltr"
            className="bidi-isolate text-[12px] font-normal leading-none text-[var(--ink-secondary)] tabular-nums"
          >
            {progressPercent}%
          </span>
        </div>
      </nav>
    ),
  });

  const handleBack = () => {
    saveRoleDraft(role, values);
    if (scopedIndex === 0) {
      router.push(
        sectionScoped || isEditingExistingRole
          ? PANEL_ROUTES.dashboard
          : PANEL_ROUTES.roleSelect
      );
    } else {
      const prevStep = visibleSteps[scopedIndex - 1];
      router.push(
        `${PANEL_ROUTES.onboardingStep(role, prevStep.stepNumber)}${scopeSuffix}`
      );
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const schema = getStepSchema(role, stepNumber);
    const isHiddenIdentityStep =
      sectionScoped && (role === 'student' || role === 'visitor') && stepNumber === 1;
    const hasValidName =
      typeof values.fullName === 'string' && values.fullName.trim().length >= 2;
    const validationPayload =
      isHiddenIdentityStep && !hasValidName
        ? {
            ...values,
            fullName: state.fullName.trim().length >= 2 ? state.fullName : '—',
          }
        : values;

    const parsed = schema.safeParse(validationPayload);

    if (!parsed.success) {
      const nextErrors = extractZodFieldErrors(parsed.error);
      setErrors(nextErrors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});
    const parsedData = { ...(parsed.data as Record<string, unknown>) };
    if (isHiddenIdentityStep && !hasValidName) {
      parsedData.fullName = typeof values.fullName === 'string' ? values.fullName : '';
    }
    const merged = { ...values, ...parsedData };
    saveRoleDraft(role, merged);

    if (isFinalStep) {
      completeRoleOnboarding(role, merged);
      router.push(PANEL_ROUTES.dashboard);
    } else {
      const nextStep = visibleSteps[scopedIndex + 1];
      router.push(
        `${PANEL_ROUTES.onboardingStep(role, nextStep.stepNumber)}${scopeSuffix}`
      );
    }
  };

  const errorCount = useMemo(() => Object.keys(errors).length, [errors]);

  if (!isStoreReady) {
    return (
      <div
        data-panel-surface=""
        className="px-4 py-6 pt-[calc(var(--grid-subbar)+24px)] desktop:p-12 desktop:pt-[calc(var(--grid-subbar)+40px)]"
      >
        <PanelSkeletonBlock rows={4} />
      </div>
    );
  }

  const renderStepFields = () => {
    const commonProps = { values, setField, errors, dict };

    switch (role) {
      case 'student':
        return stepNumber === 1 ? (
          <StudentStep1Fields
            {...commonProps}
            hideIdentityFullName={sectionScoped}
          />
        ) : (
          <StudentStep2Fields {...commonProps} />
        );
      case 'designer':
        return stepNumber === 1 ? (
          <DesignerStep1Fields {...commonProps} />
        ) : (
          <DesignerStep2Fields {...commonProps} />
        );
      case 'visitor':
        return (
          <VisitorStep1Fields
            {...commonProps}
            hideIdentityFullName={sectionScoped}
          />
        );
      case 'client':
        return stepNumber === 1 ? (
          <CommercialStep1Fields
            {...commonProps}
            phoneVerified={state.phoneVerified}
          />
        ) : stepNumber === 2 ? (
          <ClientStep2Fields {...commonProps} />
        ) : (
          <ClientStep3Fields {...commonProps} />
        );
      case 'investor':
        return stepNumber === 1 ? (
          <CommercialStep1Fields
            {...commonProps}
            phoneVerified={state.phoneVerified}
          />
        ) : stepNumber === 2 ? (
          <InvestorStep2Fields {...commonProps} />
        ) : (
          <InvestorStep3Fields {...commonProps} />
        );
      case 'landowner':
        return stepNumber === 1 ? (
          <CommercialStep1Fields
            {...commonProps}
            phoneVerified={state.phoneVerified}
          />
        ) : stepNumber === 2 ? (
          <LandownerStep2Fields {...commonProps} />
        ) : (
          <LandownerStep3Fields {...commonProps} />
        );
    }
  };

  return (
    <div
      data-panel-surface=""
      className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full flex-col pt-[var(--grid-subbar)]"
    >
      {/* Step Header Strip */}
      <header className="flex flex-col gap-2.5 border-b border-[var(--grid-line)] px-4 py-4 text-start desktop:flex-row desktop:items-end desktop:justify-between desktop:px-12 desktop:py-8">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)] tabular-nums">
            <span>{roleCopy.title}</span>
            <span aria-hidden="true">·</span>
            <span>
              {dict.common.stepOf} {scopedStepNumber} / {scopedTotalSteps}
            </span>
          </div>
          <h1 className="text-[clamp(1.125rem,4vw,2rem)] font-light leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.45] rtl:tracking-normal">
            {currentStepTitle}
          </h1>
        </div>

        <div className="text-[12px] text-[var(--ink-muted)]">
          {draftState === 'saving'
            ? dict.common.savingDraft
            : dict.common.savedDraft}
        </div>
      </header>

      {/* Main Form Body */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col justify-between"
      >
        <div className="mx-auto w-full max-w-xl flex-1 space-y-8 px-4 py-6 desktop:px-8 desktop:py-10">
          {errorCount > 0 ? (
            <PanelErrorBlock
              title={dict.common.states.errorTitle}
              subtitle={dict.common.states.errorSubtitle}
              retryLabel={dict.common.states.retryCta}
              onRetry={() => setErrors({})}
            />
          ) : null}

          <PanelAccordionGroup>{renderStepFields()}</PanelAccordionGroup>
        </div>

        {/* Sticky 50/50 Split Bottom Navigation Bar With '+' Crosshairs */}
        <div
          className={cn(
            'relative sticky bottom-[var(--grid-bottom)] z-20 grid grid-cols-2 border-t border-[var(--grid-line)]',
            'bg-[var(--bg-header-glass)] backdrop-blur-md backdrop-saturate-150 [transform:translateZ(0)]'
          )}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[7px] -start-[7px] z-[35] block h-[13px] w-[13px]"
          >
            <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)]" />
            <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)]" />
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[7px] -end-[7px] z-[35] block h-[13px] w-[13px]"
          >
            <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)]" />
            <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)]" />
          </span>

          <button
            type="button"
            onClick={handleBack}
            className="group flex min-w-0 cursor-pointer items-center justify-start gap-3 border-e border-[var(--grid-line)] p-4 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
          >
            <BackIcon
              className="h-5 w-5 shrink-0 text-[var(--ink-secondary)] transition-colors group-hover:text-[var(--ink-primary)]"
              aria-hidden="true"
            />
            <span className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
              {scopedIndex === 0 && (sectionScoped || isEditingExistingRole)
                ? dict.roleSelect.backToDashboard
                : dict.common.back}
            </span>
          </button>

          <button
            type="submit"
            className="group flex min-w-0 cursor-pointer items-center justify-end gap-3 p-4 text-end transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
          >
            <span className="truncate text-[14px] font-semibold text-[var(--brand-primary)]">
              {isFinalStep
                ? sectionScoped || isEditingExistingRole
                  ? dict.common.saveChanges
                  : dict.common.completeAndEnter
                : dict.common.saveAndContinue}
            </span>
            <ForwardIcon
              className="h-5 w-5 shrink-0 text-[var(--brand-primary)]"
              aria-hidden="true"
            />
          </button>
        </div>
      </form>
    </div>
  );
}
