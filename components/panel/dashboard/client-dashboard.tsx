'use client';

import { useMemo, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  Download,
  Eye,
  FileText,
  Layers,
  Trash2,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import {
  CLIENT_MILESTONE_IDS,
  VIRTUAL_TOUR_PHASES,
  type ClientServiceId,
  type ServiceTaskStatus,
  type VirtualTourPhase,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  DEMO_EXISTING_ROLE_DATA,
  MEETING_TIME_SLOTS,
  MOCK_CLIENT_DELIVERABLES,
  MOCK_CLIENT_MILESTONES,
  MOCK_CLIENT_SERVICE_TASKS,
  MOCK_VIRTUAL_TOUR_SCENES,
  pickText,
  type ClientDeliverableItem,
  type ClientServiceTask,
} from '@/lib/panel/mocks/panel-mocks';
import {
  extractZodFieldErrors,
  meetingBookingSchema,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  bookPanelMeeting,
  cancelPanelMeeting,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_INPUT_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelField,
  PanelRadioGroup,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type ClientSectionId =
  | 'overview'
  | 'timeline'
  | 'deliverables'
  | 'virtualTour'
  | 'meetings';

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

export function ClientDashboard({
  locale,
  dict,
  state,
  activeSection,
  onNavigateSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: ClientSectionId;
  readonly onNavigateSection: (section: ClientSectionId) => void;
}) {
  const clientData = state.roleData.client ?? DEMO_EXISTING_ROLE_DATA.client;
  const cd = dict.workspace.client;

  /* 360 Virtual Tour interactive state */
  const [tourPhase, setTourPhase] = useState<VirtualTourPhase>('proposed');
  const [azimuth, setAzimuth] = useState<number>(145);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);

  /* Meeting booking form state */
  const [meetingMode, setMeetingMode] = useState<'in_person' | 'online'>('in_person');
  const [meetingDate, setMeetingDate] = useState<string>('1404/09/25');
  const [meetingSlot, setMeetingSlot] = useState<string>(MEETING_TIME_SLOTS[0]);
  const [meetingTopic, setMeetingTopic] = useState<string>('');
  const [meetingErrors, setMeetingErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [meetingBookedNotice, setMeetingBookedNotice] = useState<boolean>(false);

  /* Merge user's selected services with mock technical tasks */
  const serviceTasks: readonly ClientServiceTask[] = useMemo(() => {
    const selected = clientData.servicesNeeded ?? [];
    if (selected.length === 0) return MOCK_CLIENT_SERVICE_TASKS;

    return selected.map((serviceId: ClientServiceId, index: number) => {
      const existing = MOCK_CLIENT_SERVICE_TASKS.find(
        (task) => task.serviceId === serviceId
      );
      if (existing) return existing;
      const fallbackStatus: ServiceTaskStatus =
        index === 0 ? 'approved' : index === 1 ? 'in_progress' : 'pending';
      return {
        id: `srv-user-${serviceId}`,
        serviceId,
        status: fallbackStatus,
        updatedAt: '1404/09/14 · 10:00',
        leadName: { fa: 'تیم فنی رسمان', en: 'Rasman Technical Lead' },
        note: {
          fa: 'بر اساس پرسشنامه پروژه شما در صف برنامه‌ریزی قرار گرفت.',
          en: 'Queued in technical schedule based on your project brief.',
        },
      };
    });
  }, [clientData.servicesNeeded]);

  const activeTourScene =
    MOCK_VIRTUAL_TOUR_SCENES.find((s) => s.phase === tourPhase) ??
    MOCK_VIRTUAL_TOUR_SCENES[0];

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
    setMeetingBookedNotice(true);
  };

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) DOSSIER MILESTONE TRACKER (6 STAGES) */}
      {showAll || activeSection === 'timeline' ? (
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-6 flex flex-col justify-between gap-3 desktop:flex-row desktop:items-end">
            <div className="space-y-1 text-start">
              <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                {cd.dossierTimelineTitle}
              </h2>
              <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {cd.dossierTimelineSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
              <span>{clientData.projectCity || clientData.city}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="bidi-isolate tabular-nums">
                {clientData.landAreaSqm} {dict.common.sqmUnit}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {dict.options.clientProjectStages[clientData.projectStage]}
              </span>
            </div>
          </div>

          <ol className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2 desktop:grid-cols-3">
            {CLIENT_MILESTONE_IDS.map((milestoneId, idx) => {
              const record =
                MOCK_CLIENT_MILESTONES.find((m) => m.id === milestoneId) ??
                MOCK_CLIENT_MILESTONES[idx];
              const isDone = record.status === 'done';
              const isCurrent = record.status === 'current';

              return (
                <li
                  key={milestoneId}
                  className={cn(
                    'flex flex-col justify-between gap-4 bg-[var(--bg-canvas)] p-4 text-start transition-colors',
                    isCurrent && 'bg-[var(--surface-hover)]'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className="bidi-isolate text-[11px] font-medium tabular-nums text-[var(--ink-muted)]"
                    >
                      0{idx + 1}
                    </span>
                    <span
                      dir="ltr"
                      className="bidi-isolate text-[11px] tabular-nums text-[var(--ink-muted)]"
                    >
                      {record.dateLabel}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        'text-[13px] leading-[1.45]',
                        isDone || isCurrent
                          ? 'font-medium text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)]'
                      )}
                    >
                      {cd.milestones[milestoneId]}
                    </span>
                    {isDone ? (
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)]"
                        aria-hidden="true"
                      />
                    ) : isCurrent ? (
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-text-hover)]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {/* 2) PER-SERVICE TECHNICAL TIMELINE */}
      {showAll || activeSection === 'timeline' ? (
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-5 space-y-1 text-start">
            <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
              {cd.technicalTimelineTitle}
            </h2>
            <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {cd.technicalTimelineSubtitle}
            </p>
          </div>

          <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
            {serviceTasks.map((task) => {
              const statusTone =
                task.status === 'approved'
                  ? 'text-[var(--ink-primary)] font-medium'
                  : task.status === 'in_progress'
                    ? 'text-[var(--brand-text-hover)] font-medium'
                    : 'text-[var(--ink-muted)]';
              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-3 p-4 text-start desktop:flex-row desktop:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-medium text-[var(--ink-primary)]">
                        {dict.options.clientServices[task.serviceId]}
                      </span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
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

                  <div className="flex shrink-0 flex-wrap items-center gap-4 text-[12px]">
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums text-[var(--ink-muted)]"
                    >
                      {task.updatedAt}
                    </span>
                    <span className={statusTone}>
                      {cd.taskStatuses[task.status]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* 3) DELIVERABLES & TECHNICAL FILES */}
      {showAll || activeSection === 'deliverables' ? (
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1 text-start">
              <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
                {cd.deliverablesTitle}
              </h2>
              <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {cd.deliverablesSubtitle}
              </p>
            </div>
            {showAll ? (
              <button
                type="button"
                onClick={() => onNavigateSection('deliverables')}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                {dict.common.viewDetails}
              </button>
            ) : null}
          </div>

          <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
            {MOCK_CLIENT_DELIVERABLES.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 p-4 text-start sm:flex-row sm:items-center"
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
      ) : null}

      {/* 4) INTERACTIVE 360 VIRTUAL TOUR VIEWER */}
      {showAll || activeSection === 'virtualTour' ? (
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-5 flex flex-col justify-between gap-4 desktop:flex-row desktop:items-end">
            <div className="space-y-1 text-start">
              <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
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
                      'h-9 cursor-pointer rounded-[4px] border px-3.5 text-[12px] leading-none whitespace-nowrap transition-colors',
                      active
                        ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'border-[var(--grid-line)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    {cd.tourPhases[phase]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-rail)]">
            {/* Architectural 360 Wireframe Perspective Viewport */}
            <div className="relative h-[260px] w-full overflow-hidden border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] desktop:h-[300px]">
              <svg
                viewBox="0 0 800 320"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="h-full w-full text-[var(--grid-line-strong)]"
              >
                {/* Perspective architectural horizon & dynamic azimuth shift */}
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
                  const offset = ((idx * 80 - (azimuth / 360) * 320) % 960 + 960) % 960 - 80;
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
                {/* Architectural massing silhouette */}
                <g
                  transform={`translate(${Math.round(((azimuth - 180) / 180) * -90)}, 0)`}
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.25"
                >
                  {tourPhase === 'existing' ? (
                    <>
                      <polyline points="80,190 220,152 380,162 560,142 740,185" />
                      <rect x="260" y="130" width="120" height="52" opacity="0.7" />
                      <rect x="440" y="118" width="90" height="64" opacity="0.5" />
                    </>
                  ) : tourPhase === 'proposed' ? (
                    <>
                      <polygon points="180,220 180,112 410,88 610,120 610,220" />
                      <line x1="410" y1="88" x2="410" y2="220" />
                      <rect x="230" y="138" width="140" height="82" opacity="0.85" />
                      <rect x="442" y="142" width="128" height="78" opacity="0.7" />
                      <line x1="180" y1="168" x2="610" y2="168" opacity="0.6" />
                    </>
                  ) : (
                    <>
                      <rect x="200" y="140" width="400" height="80" strokeDasharray="6 4" />
                      <line x1="200" y1="140" x2="600" y2="220" opacity="0.45" />
                      <line x1="600" y1="140" x2="200" y2="220" opacity="0.45" />
                      <line x1="400" y1="70" x2="400" y2="220" />
                    </>
                  )}
                </g>
              </svg>

              {/* Top-start technical telemetry overlay */}
              <div className="pointer-events-none absolute start-4 top-4 flex flex-wrap items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-header-glass)] px-3 py-1.5 text-[11px] backdrop-blur-md">
                <Eye className="h-3.5 w-3.5 text-[var(--ink-primary)]" aria-hidden="true" />
                <span className="font-medium text-[var(--ink-primary)]">
                  {cd.tourPhases[tourPhase]}
                </span>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                <span dir="ltr" className="bidi-isolate tabular-nums text-[var(--ink-secondary)]">
                  {activeTourScene.elevation}
                </span>
                <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                <span dir="ltr" className="bidi-isolate tabular-nums text-[var(--ink-muted)]">
                  {azimuth}°
                </span>
              </div>

              {/* Interactive Hotspots */}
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
                      'absolute -translate-y-1/2 cursor-pointer rounded-[4px] border px-2.5 py-1 text-[11px] font-medium transition-colors',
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

            {/* Azimuth Pan Control & Scene Metadata */}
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
                  <span dir="ltr" className="bidi-isolate tabular-nums text-[var(--ink-primary)]">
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

      {/* 5) MEETING BOOKING & UPCOMING SESSIONS */}
      {showAll || activeSection === 'meetings' ? (
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-6 space-y-1 text-start">
            <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
              {cd.meetingsTitle}
            </h2>
            <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {cd.meetingsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 desktop:grid-cols-12">
            {/* Booking Form */}
            <form
              onSubmit={handleBookMeeting}
              noValidate
              className="flex flex-col gap-5 rounded-[4px] border border-[var(--grid-line)] p-5 desktop:col-span-6"
            >
              <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                {cd.bookMeetingTitle}
              </h3>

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
                    onChange={(e) => setMeetingDate(e.target.value)}
                    placeholder="1404/09/25"
                    className={cn(PANEL_INPUT_CLASS, 'bidi-isolate tabular-nums')}
                  />
                </PanelField>

                <PanelField
                  id="client-meeting-slot"
                  label={cd.timeSlotLabel}
                  required
                  errorKey={meetingErrors.timeSlot}
                  validationDict={dict.validation}
                >
                  <select
                    id="client-meeting-slot"
                    dir="ltr"
                    value={meetingSlot}
                    onChange={(e) => setMeetingSlot(e.target.value)}
                    className={cn(PANEL_INPUT_CLASS, 'bidi-isolate tabular-nums')}
                  >
                    {MEETING_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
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

              {meetingBookedNotice ? (
                <p className="flex items-center gap-2 text-[12px] font-medium text-[var(--ink-primary)]">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{cd.meetingBookedToast}</span>
                </p>
              ) : null}

              <div className="flex justify-end">
                <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>{cd.bookMeetingCta}</span>
                </button>
              </div>
            </form>

            {/* Upcoming Sessions */}
            <div className="flex flex-col gap-4 desktop:col-span-6">
              <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                {cd.upcomingMeetingsTitle}
              </h3>

              {state.meetings.length === 0 ? (
                <PanelEmptyBlock
                  title={dict.common.states.emptyTitle}
                  subtitle={dict.common.states.emptySubtitle}
                />
              ) : (
                <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
                  {state.meetings.map((mtg) => (
                    <div
                      key={mtg.id}
                      className="flex flex-col justify-between gap-3 p-4 text-start sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                          {typeof mtg.topic === 'string'
                            ? mtg.topic
                            : pickText(mtg.topic, locale)}
                        </p>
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

                      <button
                        type="button"
                        onClick={() => cancelPanelMeeting(mtg.id)}
                        className={cn(PANEL_SECONDARY_BTN_CLASS, 'h-9 px-3 text-[12px]')}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{cd.cancelMeetingCta}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
