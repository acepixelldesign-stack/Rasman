'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CalendarCheck,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Eye,
  FileCheck2,
  FileText,
  PencilLine,
  PhoneCall,
  Plus,
  SearchCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import { useAppContext } from '@/components/providers/app-provider';
import {
  CLIENT_MILESTONE_IDS,
  VIRTUAL_TOUR_PHASES,
  type ClientMilestoneId,
  type ServiceTaskStatus,
  type VirtualTourPhase,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  MEETING_TIME_SLOTS,
  pickText,
  type ClientDeliverableItem,
  type ClientProjectRecord,
  type ClientProjectStatus,
  type PanelMeetingStatus,
} from '@/lib/panel/mocks/panel-mocks';
import {
  clientStep2Schema,
  clientStep3Schema,
  extractZodFieldErrors,
  meetingBookingSchema,
  normalizeDigits,
  type ClientStep2Data,
  type ClientStep3Data,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  addClientProject,
  bookPanelMeeting,
  cancelPanelMeeting,
  updateClientProject,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
import {
  ClientStep2Fields,
  ClientStep3Fields,
} from '@/components/panel/onboarding/steps-commercial';
import {
  PANEL_CANCEL_BTN_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelAccordionGroup,
  PanelEmptyBlock,
  PanelField,
  PanelRadioGroup,
  PanelSelect,
  PanelStatusTag,
  PanelStickySplitFooter,
  PanelTabHeader,
  type PanelStatusTone,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type ClientSectionId = 'overview' | 'projects' | 'meetings';

function downloadDeliverableBrief(
  item: ClientDeliverableItem,
  locale: Locale
): void {
  if (typeof window === 'undefined') return;
  const content = [
    `RASMAN ARCHITECTURE STUDIO — DELIVERABLE PACKAGE`,
    `Code: ${item.code}`,
    `Title: ${pickText(item.title, locale)}`,
    `Phase: ${pickText(item.phase, locale)}`,
    `Format: ${item.format} (${item.fileSize})`,
    `Updated: ${item.updatedAt}`,
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${item.code.toLowerCase()}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function getMeetingStatusProps(
  status: PanelMeetingStatus,
  labels: PanelDictionary['workspace']['client']['meetingStatuses']
): { readonly tone: PanelStatusTone; readonly label: string; readonly icon: typeof Clock } {
  switch (status) {
    case 'pending':
      return { tone: 'pending', label: labels.pending, icon: Clock };
    case 'confirmed':
      return { tone: 'approved', label: labels.confirmed, icon: CheckCircle2 };
    case 'completed':
      return { tone: 'in_progress', label: labels.completed, icon: CheckCheck };
    case 'cancelled':
      return { tone: 'cancelled', label: labels.cancelled, icon: XCircle };
  }
}

function getProjectStatusProps(
  status: ClientProjectStatus,
  labels: PanelDictionary['workspace']['client']['projectStatuses']
): { readonly tone: PanelStatusTone; readonly label: string } {
  switch (status) {
    case 'approved':
      return { tone: 'approved', label: labels.approved };
    case 'in_progress':
      return { tone: 'in_progress', label: labels.in_progress };
    case 'under_review':
      return { tone: 'pending', label: labels.under_review };
  }
}

function getTaskStatusTone(status: ServiceTaskStatus): PanelStatusTone {
  switch (status) {
    case 'approved':
      return 'approved';
    case 'in_progress':
      return 'in_progress';
    case 'pending':
      return 'pending';
  }
}

function MilestoneIcon({
  id,
  className,
}: {
  readonly id: ClientMilestoneId;
  readonly className?: string;
}) {
  switch (id) {
    case 'initialRegistration':
      return <FileText className={className} aria-hidden="true" />;
    case 'formReview':
      return <SearchCheck className={className} aria-hidden="true" />;
    case 'phoneCall':
      return <PhoneCall className={className} aria-hidden="true" />;
    case 'meetingBooking':
      return <CalendarCheck className={className} aria-hidden="true" />;
    case 'feasibilitySession':
      return <Compass className={className} aria-hidden="true" />;
    case 'contractFinalized':
      return <FileCheck2 className={className} aria-hidden="true" />;
  }
}

const INITIAL_PROJECT_WIZARD_VALUES: Record<string, unknown> = {
  projectTitle: '',
  projectTypes: [],
  projectCountry: 'ایران',
  projectProvince: '',
  projectCity: '',
  projectDistrict: '',
  siteStatus: '',
  landAreaSqm: '',
  targetFloorAreaSqm: '',
  targetFloors: '',
  propertyState: '',
  projectStage: '',
  servicesNeeded: [],
  startTimeline: '',
  collaborationMode: '',
  budgetRange: '',
  hasPriorArchOrder: 'no',
  hasCurrentTeam: 'no',
  documentsStatus: 'no',
  additionalNotes: '',
};

export function ClientDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: ClientSectionId;
}) {
  const { isRtl } = useAppContext();
  const cd = dict.workspace.client;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;

  /* Unified Projects Section Mode (List / 2-Step Create or Edit Wizard / Project Detail) */
  const [projectViewMode, setProjectViewMode] = useState<
    'list' | 'create_wizard' | 'edit_wizard' | 'detail'
  >('list');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [projectWizardStep, setProjectWizardStep] = useState<1 | 2>(1);
  const [projectDraft, setProjectDraft] = useState<Record<string, unknown>>(
    INITIAL_PROJECT_WIZARD_VALUES
  );
  const [projectErrors, setProjectErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [projectCreatedNotice, setProjectCreatedNotice] = useState(false);
  const [projectUpdatedNotice, setProjectUpdatedNotice] = useState(false);

  /* 360 Virtual Tour interactive state */
  const [tourPhase, setTourPhase] = useState<VirtualTourPhase>('proposed');
  const [azimuth, setAzimuth] = useState<number>(145);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    null
  );

  /* Meeting booking modal & form state */
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [meetingMode, setMeetingMode] = useState<'in_person' | 'online'>(
    'in_person'
  );
  const [meetingDate, setMeetingDate] = useState<string>('1404/09/25');
  const [meetingSlot, setMeetingSlot] = useState<string>(MEETING_TIME_SLOTS[0]);
  const [meetingTopic, setMeetingTopic] = useState<string>('');
  const [meetingErrors, setMeetingErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [meetingBookedNotice, setMeetingBookedNotice] =
    useState<boolean>(false);

  useBodyScrollLock(isBookingModalOpen);

  useEffect(() => {
    if (!isBookingModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsBookingModalOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isBookingModalOpen]);

  const setProjectField = useCallback((key: string, value: unknown) => {
    setProjectDraft((prev) => ({ ...prev, [key]: value }));
    setProjectErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }, []);

  const selectedProject: ClientProjectRecord | null = useMemo(
    () =>
      state.clientProjects.find((p) => p.id === selectedProjectId) ?? null,
    [state.clientProjects, selectedProjectId]
  );

  const openProjectWizard = () => {
    setProjectCreatedNotice(false);
    setProjectUpdatedNotice(false);
    setProjectDraft(INITIAL_PROJECT_WIZARD_VALUES);
    setProjectErrors({});
    setProjectWizardStep(1);
    setProjectViewMode('create_wizard');
  };

  const openEditProjectWizard = (project: ClientProjectRecord) => {
    setProjectCreatedNotice(false);
    setProjectUpdatedNotice(false);
    setSelectedProjectId(project.id);
    setProjectDraft({
      projectTitle: pickText(project.title, locale),
      projectTypes: [...project.projectTypes],
      projectCountry: project.projectCountry,
      projectProvince: project.projectProvince,
      projectCity: project.projectCity,
      projectDistrict: project.projectDistrict,
      siteStatus: project.siteStatus,
      landAreaSqm: project.landAreaSqm,
      targetFloorAreaSqm: project.targetFloorAreaSqm ?? '',
      targetFloors: project.targetFloors ?? '',
      propertyState: project.propertyState,
      projectStage: project.projectStage,
      servicesNeeded: [...project.servicesNeeded],
      startTimeline: project.startTimeline,
      collaborationMode: project.collaborationMode,
      budgetRange: project.budgetRange,
      hasPriorArchOrder: project.hasPriorArchOrder ?? 'no',
      hasCurrentTeam: project.hasCurrentTeam ?? 'no',
      documentsStatus: project.documentsStatus ?? 'no',
      additionalNotes: project.additionalNotes ?? '',
    });
    setProjectErrors({});
    setProjectWizardStep(1);
    setProjectViewMode('edit_wizard');
  };

  const openProjectDetail = (project: ClientProjectRecord) => {
    setProjectCreatedNotice(false);
    setProjectUpdatedNotice(false);
    setSelectedProjectId(project.id);
    setTourPhase('proposed');
    setSelectedHotspotId(null);
    setProjectViewMode('detail');
  };

  const handleProjectWizardSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (projectWizardStep === 1) {
      const parsedStep2 = clientStep2Schema.safeParse(projectDraft);
      if (!parsedStep2.success) {
        setProjectErrors(extractZodFieldErrors(parsedStep2.error));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setProjectErrors({});
      setProjectWizardStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const parsedStep2 = clientStep2Schema.safeParse(projectDraft);
    const parsedStep3 = clientStep3Schema.safeParse(projectDraft);
    if (!parsedStep2.success || !parsedStep3.success) {
      const combined = {
        ...(parsedStep2.success ? {} : extractZodFieldErrors(parsedStep2.error)),
        ...(parsedStep3.success ? {} : extractZodFieldErrors(parsedStep3.error)),
      };
      setProjectErrors(combined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const step2Data: ClientStep2Data = parsedStep2.data;
    const step3Data: ClientStep3Data = parsedStep3.data;
    if (projectViewMode === 'edit_wizard' && selectedProject) {
      updateClientProject(selectedProject.id, {
        projectTitle: String(projectDraft.projectTitle ?? ''),
        ...step2Data,
        ...step3Data,
      });
      setProjectErrors({});
      setProjectViewMode('detail');
      setProjectUpdatedNotice(true);
      return;
    }

    addClientProject({
      projectTitle: String(projectDraft.projectTitle ?? ''),
      ...step2Data,
      ...step3Data,
    });
    setProjectErrors({});
    setProjectViewMode('list');
    setProjectCreatedNotice(true);
  };

  const handleBookMeeting = (event: FormEvent) => {
    event.preventDefault();
    setMeetingBookedNotice(false);
    const parsed = meetingBookingSchema.safeParse({
      mode: meetingMode,
      date: meetingDate,
      timeSlot: meetingSlot,
      topic: meetingTopic,
    });
    if (!parsed.success) {
      setMeetingErrors(extractZodFieldErrors(parsed.error));
      return;
    }
    setMeetingErrors({});
    bookPanelMeeting({
      mode: parsed.data.mode,
      date: parsed.data.date,
      timeSlot: parsed.data.timeSlot,
      topic: parsed.data.topic,
    });
    setMeetingTopic('');
    setIsBookingModalOpen(false);
    setMeetingBookedNotice(true);
  };

  const showAll = activeSection === 'overview';

  const activeTourScene =
    selectedProject?.virtualTourScenes.find((s) => s.phase === tourPhase) ??
    selectedProject?.virtualTourScenes[0];

  const completedMilestoneCount = selectedProject
    ? selectedProject.milestones.filter((m) => m.status === 'done').length
    : 0;
  const stepperProgressPercent = selectedProject
    ? Math.round(
        (completedMilestoneCount / Math.max(CLIENT_MILESTONE_IDS.length, 1)) *
          100
      )
    : 0;

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) MERGED PROJECTS: LIST + 2-STEP WIZARD + FULL PROJECT DETAIL (TIMELINE / DELIVERABLES / 360 TOUR) */}
      {showAll || activeSection === 'projects' ? (
        projectViewMode === 'create_wizard' || projectViewMode === 'edit_wizard' ? (
          <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom)-var(--grid-subbar))] flex-col desktop:min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))]">
            <PanelTabHeader
              stickyId="panel-client-project-create"
              title={
                projectWizardStep === 1
                  ? cd.projectWizardStep1Title
                  : cd.projectWizardStep2Title
              }
              action={
                <button
                  type="button"
                  onClick={() =>
                    setProjectViewMode(
                      projectViewMode === 'edit_wizard' ? 'detail' : 'list'
                    )
                  }
                  className={PANEL_SECONDARY_BTN_CLASS}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.common.cancel}</span>
                </button>
              }
              mobileAction={
                <button
                  type="button"
                  onClick={() =>
                    setProjectViewMode(
                      projectViewMode === 'edit_wizard' ? 'detail' : 'list'
                    )
                  }
                  aria-label={dict.common.cancel}
                  className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                >
                  <X className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              }
            />

            <form
              onSubmit={handleProjectWizardSubmit}
              noValidate
              className="flex flex-1 flex-col justify-between"
            >
              <div className="mx-auto w-full max-w-xl flex-1 space-y-8 px-4 py-6 desktop:px-8 desktop:py-10">
                <div className="flex items-center justify-between border-b border-[var(--grid-line)] pb-4 text-[12px] text-[var(--ink-muted)] tabular-nums">
                  <span>
                    {projectViewMode === 'edit_wizard'
                      ? cd.editProjectCta
                      : cd.registerProjectCta}
                  </span>
                  <span>
                    {dict.common.stepOf} {projectWizardStep} / 2
                  </span>
                </div>

                {projectWizardStep === 1 ? (
                  <div className="space-y-7">
                    <PanelField
                      id="cli-new-project-title"
                      label={cd.projectTitleLabel}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <input
                        id="cli-new-project-title"
                        type="text"
                        value={String(projectDraft.projectTitle ?? '')}
                        onChange={(e) =>
                          setProjectField('projectTitle', e.target.value)
                        }
                        placeholder={cd.projectTitlePlaceholder}
                        className={PANEL_INPUT_CLASS}
                      />
                    </PanelField>

                    <PanelAccordionGroup>
                      <ClientStep2Fields
                        values={projectDraft}
                        setField={setProjectField}
                        errors={projectErrors}
                        dict={dict}
                      />
                    </PanelAccordionGroup>
                  </div>
                ) : (
                  <PanelAccordionGroup>
                    <ClientStep3Fields
                      values={projectDraft}
                      setField={setProjectField}
                      errors={projectErrors}
                      dict={dict}
                    />
                  </PanelAccordionGroup>
                )}
              </div>

              <PanelStickySplitFooter
                startContent={
                  <button
                    type="button"
                    onClick={() => {
                      if (projectWizardStep === 1) {
                        setProjectViewMode(
                          projectViewMode === 'edit_wizard' ? 'detail' : 'list'
                        );
                      } else {
                        setProjectWizardStep(1);
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-start gap-3 p-4 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                  >
                    <BackIcon
                      className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <span className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                      {projectWizardStep === 1
                        ? dict.common.cancel
                        : dict.common.back}
                    </span>
                  </button>
                }
                endContent={
                  <button
                    type="submit"
                    className="flex w-full cursor-pointer items-center justify-end gap-3 p-4 text-end transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                  >
                    <span className="truncate text-[14px] font-semibold text-[var(--brand-primary)]">
                      {projectWizardStep === 1
                        ? dict.common.saveAndContinue
                        : projectViewMode === 'edit_wizard'
                          ? dict.common.saveChanges
                          : cd.registerProjectCta}
                    </span>
                    <ForwardIcon
                      className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                      aria-hidden="true"
                    />
                  </button>
                }
              />
            </form>
          </div>
        ) : projectViewMode === 'detail' && selectedProject ? (
          <div className="flex flex-col divide-y divide-[var(--grid-line)]">
            <PanelTabHeader
              stickyId="panel-client-project-detail"
              title={pickText(selectedProject.title, locale)}
              action={
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditProjectWizard(selectedProject)}
                    className={PANEL_SECONDARY_BTN_CLASS}
                  >
                    <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{cd.editProjectCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectViewMode('list')}
                    className={PANEL_SECONDARY_BTN_CLASS}
                  >
                    <BackIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{cd.backToProjectsCta}</span>
                  </button>
                </div>
              }
              mobileAction={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditProjectWizard(selectedProject)}
                    aria-label={cd.editProjectCta}
                    className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                  >
                    <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectViewMode('list')}
                    aria-label={cd.backToProjectsCta}
                    className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                  >
                    <BackIcon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </button>
                </div>
              }
            />

            {/* A) Project Meta + Visual Progress Bar & Icon Stepper */}
            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              {projectUpdatedNotice ? (
                <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{cd.projectUpdatedToast}</span>
                </div>
              ) : null}

              <div className="mb-6 flex flex-col justify-between gap-4 desktop:flex-row desktop:items-end">
                <div className="space-y-1.5 text-start">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                    <span dir="ltr" className="bidi-isolate font-medium tabular-nums">
                      {selectedProject.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pickText(selectedProject.location, locale)}</span>
                    <span aria-hidden="true">·</span>
                    <span dir="ltr" className="bidi-isolate tabular-nums">
                      {selectedProject.landAreaSqm} {dict.common.sqmUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {dict.options.clientProjectStages[selectedProject.projectStage]}
                    </span>
                  </div>
                  <h2 className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                    {cd.dossierTimelineTitle}
                  </h2>
                  <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                    {cd.dossierTimelineSubtitle}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <PanelStatusTag
                    {...getProjectStatusProps(
                      selectedProject.status,
                      cd.projectStatuses
                    )}
                  />
                  <span
                    dir="ltr"
                    className="bidi-isolate text-[13px] font-semibold tabular-nums text-[var(--ink-primary)]"
                  >
                    {stepperProgressPercent}%
                  </span>
                </div>
              </div>

              {/* Overall Linear Visual Progress Bar */}
              <div className="mb-6 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>{cd.projectProgressLabel}</span>
                  <span dir="ltr" className="bidi-isolate tabular-nums">
                    {completedMilestoneCount} / {CLIENT_MILESTONE_IDS.length}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
                  <div
                    className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300"
                    style={{ width: `${stepperProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* 6-Stage Icon Stepper */}
              <ol className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2 desktop:grid-cols-6">
                {CLIENT_MILESTONE_IDS.map((milestoneId, idx) => {
                  const record =
                    selectedProject.milestones.find((m) => m.id === milestoneId) ??
                    selectedProject.milestones[idx];
                  const isDone = record?.status === 'done';
                  const isCurrent = record?.status === 'current';

                  return (
                    <li
                      key={milestoneId}
                      className={cn(
                        'flex flex-col justify-between gap-4 bg-[var(--bg-canvas)] p-4 text-start',
                        isCurrent &&
                          'bg-[color-mix(in_srgb,var(--brand-primary)_7%,transparent)]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full border',
                            isDone
                              ? 'border-[var(--brand-primary)] bg-[color-mix(in_srgb,var(--brand-primary)_14%,transparent)] text-[var(--brand-primary)]'
                              : isCurrent
                                ? 'border-[var(--brand-primary)] text-[var(--brand-primary)]'
                                : 'border-[var(--grid-line)] text-[var(--ink-muted)]'
                          )}
                        >
                          <MilestoneIcon
                            id={milestoneId}
                            className="h-4 w-4 shrink-0"
                          />
                        </span>
                        <span
                          dir="ltr"
                          className="bidi-isolate text-[11px] tabular-nums text-[var(--ink-muted)]"
                        >
                          {record?.dateLabel ?? '—'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span
                          dir="ltr"
                          className="bidi-isolate block text-[10px] font-medium tabular-nums text-[var(--ink-muted)]"
                        >
                          0{idx + 1}
                        </span>
                        <span
                          className={cn(
                            'block text-[12px] leading-[1.45]',
                            isDone || isCurrent
                              ? 'font-medium text-[var(--ink-primary)]'
                              : 'text-[var(--ink-muted)]'
                          )}
                        >
                          {cd.milestones[milestoneId]}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            {/* A2) Registered Project Questionnaire Specifications */}
            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-start text-[clamp(1rem,2.4vw,1.125rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                  {cd.projectSpecsHeading}
                </h2>
              </div>

              <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 desktop:grid-cols-3">
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.projectTypes}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {selectedProject.projectTypes
                      .map((id) => dict.options.clientProjectTypes[id])
                      .join(' · ') || '—'}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.siteStatus}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {dict.options.clientSiteStatuses[selectedProject.siteStatus]}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.propertyState}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {dict.options.clientPropertyStates[selectedProject.propertyState]}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.startTimeline}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {dict.options.clientStartTimes[selectedProject.startTimeline]}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.collaborationMode}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {dict.options.clientCollaborations[selectedProject.collaborationMode]}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.fields.budgetRange}
                  </dt>
                  <dd className="mt-1.5 text-[13px] font-medium text-[var(--ink-primary)]">
                    {dict.options.clientBudgets[selectedProject.budgetRange]}
                  </dd>
                </div>
                {selectedProject.targetFloorAreaSqm ? (
                  <div className="border-b border-[var(--grid-line)] py-4 text-start">
                    <dt className="text-[11px] text-[var(--ink-muted)]">
                      {dict.fields.targetFloorAreaSqm}
                    </dt>
                    <dd
                      dir="ltr"
                      className="bidi-isolate mt-1.5 text-start text-[13px] font-medium tabular-nums text-[var(--ink-primary)]"
                    >
                      {selectedProject.targetFloorAreaSqm} {dict.common.sqmUnit}
                    </dd>
                  </div>
                ) : null}
                {selectedProject.targetFloors ? (
                  <div className="border-b border-[var(--grid-line)] py-4 text-start">
                    <dt className="text-[11px] text-[var(--ink-muted)]">
                      {dict.fields.targetFloors}
                    </dt>
                    <dd
                      dir="ltr"
                      className="bidi-isolate mt-1.5 text-start text-[13px] font-medium tabular-nums text-[var(--ink-primary)]"
                    >
                      {selectedProject.targetFloors} {dict.common.floorsUnit}
                    </dd>
                  </div>
                ) : null}
                {selectedProject.additionalNotes ? (
                  <div className="border-b border-[var(--grid-line)] py-4 text-start sm:col-span-2 desktop:col-span-3">
                    <dt className="text-[11px] text-[var(--ink-muted)]">
                      {dict.fields.additionalNotes}
                    </dt>
                    <dd className="mt-1.5 text-[13px] leading-[1.6] text-[var(--ink-primary)]">
                      {selectedProject.additionalNotes}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>

            {/* B) Technical Timeline by Selected Services */}
            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              <div className="mb-5 space-y-1 text-start">
                <h2 className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                  {cd.technicalTimelineTitle}
                </h2>
                <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cd.technicalTimelineSubtitle}
                </p>
              </div>

              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {selectedProject.serviceTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-3 px-0 py-4 text-start desktop:flex-row desktop:items-center desktop:py-5"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-medium text-[var(--ink-primary)]">
                          {dict.options.clientServices[task.serviceId]}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-[var(--ink-muted)]"
                        >
                          ·
                        </span>
                        <span className="text-[12px] text-[var(--ink-secondary)]">
                          {pickText(task.leadName, locale)}
                        </span>
                      </div>
                      <p className="text-[12px] leading-[1.6] text-[var(--ink-muted)]">
                        {pickText(task.note, locale)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-3 text-[12px]">
                      <span
                        dir="ltr"
                        className="bidi-isolate tabular-nums text-[var(--ink-muted)]"
                      >
                        {task.updatedAt}
                      </span>
                      <PanelStatusTag
                        tone={getTaskStatusTone(task.status)}
                        label={cd.taskStatuses[task.status]}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* C) Deliverables & Technical Files */}
            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              <div className="mb-5 space-y-1 text-start">
                <h2 className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                  {cd.deliverablesTitle}
                </h2>
                <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {cd.deliverablesSubtitle}
                </p>
              </div>

              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {selectedProject.deliverables.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 px-0 py-4 text-start sm:flex-row sm:items-center desktop:py-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <FileText
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 space-y-1">
                        <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                          {pickText(item.title, locale)}
                        </p>
                        <p className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {item.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{pickText(item.phase, locale)}</span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {item.format} ({item.fileSize})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {item.updatedAt}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => downloadDeliverableBrief(item, locale)}
                      className={cn(PANEL_SECONDARY_BTN_CLASS, 'shrink-0')}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{dict.common.download}</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* D) Interactive 360 Virtual Tour */}
            {activeTourScene ? (
              <section className="px-4 py-6 desktop:px-8 desktop:py-8">
                <div className="mb-5 flex flex-col justify-between gap-4 desktop:flex-row desktop:items-center">
                  <div className="space-y-1 text-start">
                    <h2 className="text-[clamp(1rem,2.4vw,1.125rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                      {cd.virtualTourTitle}
                    </h2>
                    <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                      {cd.virtualTourSubtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {VIRTUAL_TOUR_PHASES.map((phase) => {
                      const active = tourPhase === phase;
                      return (
                        <button
                          key={phase}
                          type="button"
                          onClick={() => {
                            setTourPhase(phase);
                            setSelectedHotspotId(null);
                          }}
                          className={cn(
                            'h-9 cursor-pointer rounded-full border px-3.5 text-[12px] leading-none whitespace-nowrap transition-colors',
                            active
                              ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                              : 'border-[var(--grid-line)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                          )}
                        >
                          {cd.tourPhases[phase]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="overflow-hidden rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-rail)]">
                  <div className="relative h-[260px] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] desktop:h-[300px]">
                    <svg
                      viewBox="0 0 800 320"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full text-[var(--grid-line-strong)]"
                    >
                      <line
                        x1="0"
                        y1="168"
                        x2="800"
                        y2="168"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      {Array.from({ length: 13 }).map((_, idx) => {
                        const offset =
                          (((idx * 80 - (azimuth / 360) * 320) % 960) + 960) %
                            960 -
                          80;
                        return (
                          <line
                            key={idx}
                            x1={offset}
                            y1="0"
                            x2={offset}
                            y2="320"
                            stroke="currentColor"
                            strokeWidth="0.75"
                            opacity="0.55"
                          />
                        );
                      })}
                      <g
                        transform={`translate(${Math.round(((azimuth - 180) / 180) * -90)}, 0)`}
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="1.25"
                      >
                        {tourPhase === 'existing' ? (
                          <>
                            <polyline points="80,190 220,152 380,162 560,142 740,185" />
                            <rect
                              x="260"
                              y="130"
                              width="120"
                              height="52"
                              opacity="0.7"
                            />
                            <rect
                              x="440"
                              y="118"
                              width="90"
                              height="64"
                              opacity="0.5"
                            />
                          </>
                        ) : tourPhase === 'proposed' ? (
                          <>
                            <polygon points="180,220 180,112 410,88 610,120 610,220" />
                            <line x1="410" y1="88" x2="410" y2="220" />
                            <rect
                              x="230"
                              y="138"
                              width="140"
                              height="82"
                              opacity="0.85"
                            />
                            <rect
                              x="442"
                              y="142"
                              width="128"
                              height="78"
                              opacity="0.7"
                            />
                            <line
                              x1="180"
                              y1="168"
                              x2="610"
                              y2="168"
                              opacity="0.6"
                            />
                          </>
                        ) : (
                          <>
                            <rect
                              x="200"
                              y="140"
                              width="400"
                              height="80"
                              strokeDasharray="6 4"
                            />
                            <line
                              x1="200"
                              y1="140"
                              x2="600"
                              y2="220"
                              opacity="0.45"
                            />
                            <line
                              x1="600"
                              y1="140"
                              x2="200"
                              y2="220"
                              opacity="0.45"
                            />
                            <line x1="400" y1="70" x2="400" y2="220" />
                          </>
                        )}
                      </g>
                    </svg>

                    <div className="pointer-events-none absolute start-4 top-4 flex flex-wrap items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-header-glass)] px-3 py-1.5 text-[11px] backdrop-blur-md">
                      <Eye
                        className="h-3.5 w-3.5 text-[var(--ink-primary)]"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[var(--ink-primary)]">
                        {cd.tourPhases[tourPhase]}
                      </span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span
                        dir="ltr"
                        className="bidi-isolate tabular-nums text-[var(--ink-secondary)]"
                      >
                        {activeTourScene.elevation}
                      </span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span
                        dir="ltr"
                        className="bidi-isolate tabular-nums text-[var(--ink-muted)]"
                      >
                        {azimuth}°
                      </span>
                    </div>

                    {activeTourScene.hotspots.map((hs) => {
                      const shiftedX = Math.max(
                        12,
                        Math.min(88, hs.xPercent + ((180 - azimuth) / 180) * 14)
                      );
                      const isSelected = selectedHotspotId === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() =>
                            setSelectedHotspotId(isSelected ? null : hs.id)
                          }
                          style={{
                            insetInlineStart: `${shiftedX}%`,
                            top: `${hs.yPercent}%`,
                          }}
                          className={cn(
                            'absolute -translate-y-1/2 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors',
                            isSelected
                              ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] text-[var(--btn-start-ink)]'
                              : 'border-[var(--grid-line)] bg-[var(--bg-header-glass)] text-[var(--ink-primary)] backdrop-blur-md hover:border-[var(--ink-primary)]'
                          )}
                        >
                          {pickText(hs.label, locale)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col justify-between gap-4 p-4 desktop:flex-row desktop:items-center">
                    <div className="space-y-1 text-start">
                      <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                        {pickText(activeTourScene.title, locale)}
                      </p>
                      <p className="text-[12px] leading-[1.6] text-[var(--ink-secondary)]">
                        {pickText(activeTourScene.summary, locale)}
                      </p>
                    </div>

                    <div className="flex w-full shrink-0 flex-col gap-1.5 desktop:w-[260px]">
                      <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                        <span className="inline-flex items-center gap-1.5">
                          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cd.tourInteractiveHint}</span>
                        </span>
                        <span
                          dir="ltr"
                          className="bidi-isolate tabular-nums text-[var(--ink-primary)]"
                        >
                          {azimuth}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={azimuth}
                        onChange={(e) => setAzimuth(Number(e.target.value))}
                        aria-label={cd.virtualTourTitle}
                        className="h-1.5 w-full cursor-pointer accent-[var(--ink-primary)]"
                      />
                    </div>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        ) : (
          <div>
            <PanelTabHeader
              stickyId="panel-client-projects"
              title={cd.projectsTitle}
              action={
                <button
                  type="button"
                  onClick={openProjectWizard}
                  className={PANEL_PRIMARY_BTN_CLASS}
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{cd.registerProjectCta}</span>
                </button>
              }
              mobileAction={
                <button
                  type="button"
                  onClick={openProjectWizard}
                  aria-label={cd.registerProjectCta}
                  className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                >
                  <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              }
            />

            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {cd.projectsSubtitle}
              </p>

              {projectCreatedNotice ? (
                <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{cd.projectCreatedToast}</span>
                </div>
              ) : null}

              {state.clientProjects.length === 0 ? (
                <PanelEmptyBlock
                  title={dict.common.states.emptyTitle}
                  subtitle={dict.common.states.emptySubtitle}
                  actionLabel={cd.registerProjectCta}
                  onAction={openProjectWizard}
                />
              ) : (
                <div className="grid grid-cols-1 gap-x-8 desktop:grid-cols-2">
                  {state.clientProjects.map((project) => {
                    const statusProps = getProjectStatusProps(
                      project.status,
                      cd.projectStatuses
                    );
                    const doneCount = project.milestones.filter(
                      (m) => m.status === 'done'
                    ).length;
                    const pct = Math.round(
                      (doneCount / Math.max(CLIENT_MILESTONE_IDS.length, 1)) * 100
                    );

                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => openProjectDetail(project)}
                        className="flex cursor-pointer flex-col justify-between gap-5 border-b border-[var(--grid-line)] px-0 py-5 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] sm:px-2"
                      >
                        <div className="w-full space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                            <span className="flex items-center gap-2">
                              <span
                                dir="ltr"
                                className="bidi-isolate font-medium tabular-nums"
                              >
                                {project.code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                dir="ltr"
                                className="bidi-isolate tabular-nums"
                              >
                                {project.landAreaSqm} {dict.common.sqmUnit}
                              </span>
                            </span>
                            <PanelStatusTag
                              tone={statusProps.tone}
                              label={statusProps.label}
                            />
                          </div>

                          <h3 className="flex items-center gap-2 text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                            <Building2
                              className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                              aria-hidden="true"
                            />
                            <span>{pickText(project.title, locale)}</span>
                          </h3>

                          <p className="text-[13px] text-[var(--ink-secondary)]">
                            {pickText(project.location, locale)}
                          </p>
                        </div>

                        <div className="w-full space-y-2.5 border-t border-[var(--grid-line)] pt-3 text-[12px]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[var(--ink-muted)]">
                              {dict.options.clientProjectStages[project.projectStage]}
                            </span>
                            <span
                              dir="ltr"
                              className="bidi-isolate font-medium tabular-nums text-[var(--ink-primary)]"
                            >
                              {pct}%
                            </span>
                          </div>
                          <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--grid-line)]">
                            <div
                              className="h-full rounded-full bg-[var(--brand-primary)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )
      ) : null}

      {/* 2) MEETINGS MANAGEMENT: Aligned 84px Header + White/Black Request CTA + Modal + Translucent Red Cancel */}
      {showAll || activeSection === 'meetings' ? (
        <section className="flex flex-col">
          <PanelTabHeader
            stickyId="panel-client-meetings"
            title={cd.meetingsTitle}
            action={
              <button
                type="button"
                onClick={() => {
                  setMeetingErrors({});
                  setMeetingBookedNotice(false);
                  setIsBookingModalOpen(true);
                }}
                className={PANEL_PRIMARY_BTN_CLASS}
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cd.requestMeetingCta}</span>
              </button>
            }
            mobileAction={
              <button
                type="button"
                onClick={() => {
                  setMeetingErrors({});
                  setMeetingBookedNotice(false);
                  setIsBookingModalOpen(true);
                }}
                aria-label={cd.requestMeetingCta}
                className={PANEL_MOBILE_STICKY_ACTION_CLASS}
              >
                <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            }
          />

          <div className="px-4 py-2 desktop:px-8 desktop:py-4">
            {meetingBookedNotice ? (
              <div className="my-3 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cd.meetingBookedToast}</span>
              </div>
            ) : null}

            {state.meetings.length === 0 ? (
              <div className="py-4">
                <PanelEmptyBlock
                  title={dict.common.states.emptyTitle}
                  subtitle={dict.common.states.emptySubtitle}
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {state.meetings.map((mtg) => {
                  const canCancel =
                    mtg.status === 'pending' || mtg.status === 'confirmed';
                  const statusProps = getMeetingStatusProps(
                    mtg.status,
                    cd.meetingStatuses
                  );
                  const StatusIcon = statusProps.icon;

                  return (
                    <article
                      key={mtg.id}
                      className="flex flex-col justify-between gap-3 px-0 py-4 text-start sm:flex-row sm:items-center desktop:py-5"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h2 className="text-[clamp(0.875rem,2vw,0.9375rem)] font-medium text-[var(--ink-primary)]">
                            {typeof mtg.topic === 'string'
                              ? mtg.topic
                              : pickText(mtg.topic, locale)}
                          </h2>
                          <PanelStatusTag
                            tone={statusProps.tone}
                            label={statusProps.label}
                            icon={
                              <StatusIcon
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            }
                          />
                        </div>

                        <p className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                          <span>
                            {mtg.mode === 'in_person'
                              ? cd.modeInPerson
                              : cd.modeOnline}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {mtg.date}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span dir="ltr" className="bidi-isolate tabular-nums">
                            {mtg.timeSlot}
                          </span>
                        </p>
                      </div>

                      {canCancel ? (
                        <button
                          type="button"
                          onClick={() => cancelPanelMeeting(mtg.id)}
                          className={cn(PANEL_CANCEL_BTN_CLASS, 'shrink-0')}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cd.cancelMeetingCta}</span>
                        </button>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Request Meeting Modal */}
          <AnimatePresence>
            {isBookingModalOpen ? (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={cd.bookMeetingTitle}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
              >
                <button
                  type="button"
                  aria-label={dict.common.cancel}
                  onClick={() => setIsBookingModalOpen(false)}
                  className="fixed inset-0 cursor-default"
                />

                <motion.div
                  data-scroll-lock-allow=""
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--grid-line)] px-5 py-4">
                    <h2 className="text-[16px] font-medium text-[var(--ink-primary)]">
                      {cd.bookMeetingTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsBookingModalOpen(false)}
                      aria-label={dict.common.cancel}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <form
                    onSubmit={handleBookMeeting}
                    noValidate
                    className="flex flex-col gap-5 p-5"
                  >
                    <PanelField
                      label={cd.modeLabel}
                      required
                      errorKey={meetingErrors.mode}
                      validationDict={dict.validation}
                    >
                      <PanelRadioGroup
                        value={meetingMode}
                        onChange={setMeetingMode}
                        options={[
                          { value: 'in_person', label: cd.modeInPerson },
                          { value: 'online', label: cd.modeOnline },
                        ]}
                      />
                    </PanelField>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <PanelField
                        id="client-meeting-date"
                        label={cd.dateLabel}
                        required
                        errorKey={meetingErrors.date}
                        validationDict={dict.validation}
                      >
                        <input
                          id="client-meeting-date"
                          type="text"
                          dir="ltr"
                          value={meetingDate}
                          onChange={(e) =>
                            setMeetingDate(normalizeDigits(e.target.value))
                          }
                          placeholder="1404/09/25"
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate tabular-nums'
                          )}
                        />
                      </PanelField>

                      <PanelField
                        id="client-meeting-slot"
                        label={cd.timeSlotLabel}
                        required
                        errorKey={meetingErrors.timeSlot}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="client-meeting-slot"
                          value={meetingSlot}
                          onChange={(val) => setMeetingSlot(val)}
                          className="bidi-isolate tabular-nums"
                          options={MEETING_TIME_SLOTS.map((slot) => ({
                            value: slot,
                            label: slot,
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelField
                      id="client-meeting-topic"
                      label={cd.topicLabel}
                      required
                      errorKey={meetingErrors.topic}
                      validationDict={dict.validation}
                    >
                      <input
                        id="client-meeting-topic"
                        type="text"
                        value={meetingTopic}
                        onChange={(e) => setMeetingTopic(e.target.value)}
                        placeholder={cd.topicPlaceholder}
                        className={PANEL_INPUT_CLASS}
                      />
                    </PanelField>

                    <div className="grid w-full grid-cols-1 gap-2.5 border-t border-[var(--grid-line)] pt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setIsBookingModalOpen(false)}
                        className={cn(PANEL_SECONDARY_BTN_CLASS, 'w-full')}
                      >
                        {dict.common.cancel}
                      </button>
                      <button
                        type="submit"
                        className={cn(PANEL_PRIMARY_BTN_CLASS, 'w-full')}
                      >
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        <span>{cd.bookMeetingCta}</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>
      ) : null}
    </div>
  );
}
