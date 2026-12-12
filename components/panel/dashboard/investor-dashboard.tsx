'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Calendar,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  PencilLine,
  Plus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import { getOnboardingStepPath } from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  DEMO_EXISTING_ROLE_DATA,
  MEETING_TIME_SLOTS,
  MOCK_INVESTOR_OPPORTUNITIES,
  pickText,
  type PanelMeetingStatus,
} from '@/lib/panel/mocks/panel-mocks';
import {
  extractZodFieldErrors,
  meetingBookingSchema,
  normalizeDigits,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  bookInvestorMeeting,
  cancelInvestorMeeting,
  toggleInvestorOpportunity,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
import {
  PANEL_CANCEL_BTN_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelField,
  PanelRadioGroup,
  PanelSelect,
  PanelStatusTag,
  PanelTabHeader,
  type PanelStatusTone,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type InvestorSectionId =
  | 'overview'
  | 'profile'
  | 'opportunities'
  | 'feasibility';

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

export function InvestorDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: InvestorSectionId;
}) {
  const investorData = state.roleData.investor ?? DEMO_EXISTING_ROLE_DATA.investor;
  const idict = dict.workspace.investor;
  const cd = dict.workspace.client;

  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('all');

  /* Client-parity Review Session Booking Modal */
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [meetingMode, setMeetingMode] = useState<'in_person' | 'online'>(
    'in_person'
  );
  const [sessionDate, setSessionDate] = useState('1404/09/27');
  const [sessionSlot, setSessionSlot] = useState(MEETING_TIME_SLOTS[1]);
  const [sessionTopic, setSessionTopic] = useState('');
  const [sessionErrors, setSessionErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [sessionBooked, setSessionBooked] = useState(false);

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

  const sectorOptions = useMemo(() => {
    const unique = new Map<string, string>();
    for (const opp of MOCK_INVESTOR_OPPORTUNITIES) {
      const label = pickText(opp.sector, locale);
      unique.set(opp.sector.en, label);
    }
    return Array.from(unique.entries());
  }, [locale]);

  const filteredOpportunities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_INVESTOR_OPPORTUNITIES.filter((opp) => {
      if (sectorFilter !== 'all' && opp.sector.en !== sectorFilter) return false;
      if (!q) return true;
      return (
        opp.title.fa.toLowerCase().includes(q) ||
        opp.title.en.toLowerCase().includes(q) ||
        opp.location.fa.toLowerCase().includes(q) ||
        opp.location.en.toLowerCase().includes(q) ||
        opp.code.toLowerCase().includes(q)
      );
    });
  }, [query, sectorFilter]);

  const handleBookSession = (event: FormEvent) => {
    event.preventDefault();
    setSessionBooked(false);
    const parsed = meetingBookingSchema.safeParse({
      mode: meetingMode,
      date: sessionDate,
      timeSlot: sessionSlot,
      topic: sessionTopic,
    });
    if (!parsed.success) {
      setSessionErrors(extractZodFieldErrors(parsed.error));
      return;
    }
    setSessionErrors({});
    bookInvestorMeeting({
      mode: parsed.data.mode,
      date: parsed.data.date,
      timeSlot: parsed.data.timeSlot,
      topic: parsed.data.topic,
    });
    setSessionTopic('');
    setIsBookingModalOpen(false);
    setSessionBooked(true);
  };

  const goalsGridColsClass =
    investorData.primaryGoals.length === 1
      ? 'desktop:grid-cols-1'
      : investorData.primaryGoals.length === 2
        ? 'desktop:grid-cols-2'
        : 'desktop:grid-cols-3';

  const editProfileHref = `${getOnboardingStepPath('investor', 2)}?scope=section`;
  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) BOXED HAIRLINE CARD SUMMARY OF INVESTMENT GOALS & PREFERENCES */}
      {showAll || activeSection === 'profile' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-investor-profile"
            title={idict.profileTitle}
            action={
              <Link
                href={editProfileHref}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{idict.editProfileCta}</span>
              </Link>
            }
            mobileAction={
              <Link
                href={editProfileHref}
                aria-label={idict.editProfileCta}
                className={PANEL_MOBILE_STICKY_ACTION_CLASS}
              >
                <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
              </Link>
            }
          />
          <section className="space-y-6 px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {idict.profileSubtitle}
            </p>

            {/* Primary Goals Cards matching Student Skill Track Grid + Frame --grid-line */}
            {investorData.primaryGoals.length > 0 ? (
              <div
                className={cn(
                  'grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)]',
                  goalsGridColsClass
                )}
              >
                {investorData.primaryGoals.map((goalId) => (
                  <article
                    key={goalId}
                    className="flex flex-col justify-between gap-4 bg-[var(--bg-canvas)] p-5 text-start"
                  >
                    <div className="space-y-2">
                      <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                        {idict.goalCardEyebrow}
                      </p>
                      <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium leading-[1.45] text-[var(--ink-primary)]">
                        {dict.options.investorGoals[goalId]}
                      </h3>
                    </div>
                    <p className="border-t border-[var(--grid-line)] pt-3 text-[12px] text-[var(--ink-secondary)]">
                      {dict.options.investorHorizons[investorData.timeHorizon]}
                      {' · '}
                      {dict.options.investorRoles[investorData.desiredRole]}
                    </p>
                  </article>
                ))}
              </div>
            ) : null}

            {/* Capital & Mandate Parameters Boxed Grid */}
            <dl className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2 desktop:grid-cols-4">
              <div className="bg-[var(--bg-canvas)] p-5 text-start">
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.capitalRange}
                </dt>
                <dd className="mt-2 text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.options.investorCapitalRanges[investorData.capitalRange]}
                </dd>
              </div>
              <div className="bg-[var(--bg-canvas)] p-5 text-start">
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.capitalType}
                </dt>
                <dd className="mt-2 text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.options.investorCapitalTypes[investorData.capitalType]}
                </dd>
              </div>
              <div className="bg-[var(--bg-canvas)] p-5 text-start">
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.timeHorizon}
                </dt>
                <dd className="mt-2 text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.options.investorHorizons[investorData.timeHorizon]}
                </dd>
              </div>
              <div className="bg-[var(--bg-canvas)] p-5 text-start">
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.investorDesiredRole}
                </dt>
                <dd className="mt-2 text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.options.investorRoles[investorData.desiredRole]}
                </dd>
              </div>
            </dl>

            {/* Target Sectors, Commissioned Services, Activity Types & Preferred Scopes */}
            <div className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2">
              <article className="flex flex-col justify-between gap-3 bg-[var(--bg-canvas)] p-5 text-start">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {idict.mandateCardEyebrow}
                  </p>
                  <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                    {idict.sectorsCardTitle}
                  </h3>
                </div>
                <p className="border-t border-[var(--grid-line)] pt-3 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {investorData.sectors
                    .map((sec) => dict.options.investorSectors[sec])
                    .join(' · ') || '—'}
                </p>
              </article>

              <article className="flex flex-col justify-between gap-3 bg-[var(--bg-canvas)] p-5 text-start">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {idict.mandateCardEyebrow}
                  </p>
                  <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                    {idict.servicesCardTitle}
                  </h3>
                </div>
                <p className="border-t border-[var(--grid-line)] pt-3 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {investorData.servicesFromRasman
                    .map((srv) => dict.options.investorServices[srv])
                    .join(' · ') || '—'}
                </p>
              </article>

              <article className="flex flex-col justify-between gap-3 bg-[var(--bg-canvas)] p-5 text-start">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {idict.mandateCardEyebrow}
                  </p>
                  <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                    {dict.fields.investorActivityType}
                  </h3>
                </div>
                <p className="border-t border-[var(--grid-line)] pt-3 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {investorData.activityType
                    ? dict.options.investorActivityTypes[investorData.activityType] ?? '—'
                    : '—'}
                </p>
              </article>

              <article className="flex flex-col justify-between gap-3 bg-[var(--bg-canvas)] p-5 text-start">
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {idict.mandateCardEyebrow}
                  </p>
                  <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                    {dict.fields.preferredGeoScopes}
                  </h3>
                </div>
                <p className="border-t border-[var(--grid-line)] pt-3 text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                  {investorData.preferredGeoScopes
                    .map((sc) => dict.options.investorGeoScopes[sc])
                    .join(' · ') || '—'}
                </p>
              </article>
            </div>
          </section>
        </div>
      ) : null}

      {/* 2) CURATED INVESTMENT OPPORTUNITIES */}
      {showAll || activeSection === 'opportunities' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-investor-opportunities"
            title={idict.opportunitiesTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <div className="mb-5 flex flex-col justify-between gap-4 desktop:flex-row desktop:items-end">
              <p className="text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {idict.opportunitiesSubtitle}
              </p>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={dict.common.searchPlaceholder}
                    className={cn(PANEL_INPUT_CLASS, 'h-9 ps-9 text-[13px] sm:w-[210px]')}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSectorFilter('all')}
                    className={cn(
                      'h-9 cursor-pointer rounded-full border px-3.5 text-[12px] whitespace-nowrap transition-colors',
                      sectorFilter === 'all'
                        ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    {dict.common.allFilter}
                  </button>
                  {sectorOptions.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSectorFilter(key)}
                      className={cn(
                        'h-9 cursor-pointer rounded-full border px-3.5 text-[12px] whitespace-nowrap transition-colors',
                        sectorFilter === key
                          ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                          : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filteredOpportunities.length === 0 ? (
              <PanelEmptyBlock
                title={dict.common.states.emptyTitle}
                subtitle={dict.common.states.emptySubtitle}
                actionLabel={dict.common.allFilter}
                onAction={() => {
                  setQuery('');
                  setSectorFilter('all');
                }}
              />
            ) : (
              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {filteredOpportunities.map((opp) => {
                  const isShortlisted = state.investorShortlistIds.includes(opp.id);
                  return (
                    <article
                      key={opp.id}
                      className="flex flex-col justify-between gap-5 px-0 py-4 text-start desktop:flex-row desktop:items-center desktop:py-5"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                          <span dir="ltr" className="bidi-isolate font-medium tabular-nums">
                            {opp.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{pickText(opp.sector, locale)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pickText(opp.location, locale)}</span>
                        </div>

                        <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                          {pickText(opp.title, locale)}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12px] text-[var(--ink-secondary)]">
                          <span>
                            {idict.capitalRequiredLabel}:{' '}
                            <strong className="font-medium text-[var(--ink-primary)]">
                              {pickText(opp.capitalRequired, locale)}
                            </strong>
                          </span>
                          <span>
                            {idict.roiLabel}:{' '}
                            <strong
                              dir="ltr"
                              className="bidi-isolate font-medium tabular-nums text-[var(--ink-primary)]"
                            >
                              {opp.projectedRoi}
                            </strong>
                          </span>
                          <span>
                            {idict.horizonLabel}: {pickText(opp.horizon, locale)}
                          </span>
                          <span>
                            {idict.areaLabel}:{' '}
                            <span dir="ltr" className="bidi-isolate tabular-nums">
                              {opp.areaSqm} {dict.common.sqmUnit}
                            </span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleInvestorOpportunity(opp.id)}
                        className={cn(
                          isShortlisted
                            ? PANEL_SECONDARY_BTN_CLASS
                            : PANEL_PRIMARY_BTN_CLASS,
                          'shrink-0'
                        )}
                      >
                        {isShortlisted ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>{idict.interestRecordedLabel}</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                            <span>{idict.expressInterestCta}</span>
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* 3) MEETINGS & CONSULTATION (1:1 PARITY WITH CLIENT MEETINGS) */}
      {showAll || activeSection === 'feasibility' ? (
        <section className="flex flex-col">
          <PanelTabHeader
            stickyId="panel-investor-feasibility"
            title={idict.feasibilityTitle}
            action={
              <button
                type="button"
                onClick={() => {
                  setSessionErrors({});
                  setSessionBooked(false);
                  setIsBookingModalOpen(true);
                }}
                className={PANEL_PRIMARY_BTN_CLASS}
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{idict.requestMeetingCta}</span>
              </button>
            }
            mobileAction={
              <button
                type="button"
                onClick={() => {
                  setSessionErrors({});
                  setSessionBooked(false);
                  setIsBookingModalOpen(true);
                }}
                aria-label={idict.requestMeetingCta}
                className={PANEL_MOBILE_STICKY_ACTION_CLASS}
              >
                <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            }
          />

          <div className="px-4 py-2 desktop:px-8 desktop:py-4">
            {sessionBooked ? (
              <div className="my-3 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{cd.meetingBookedToast}</span>
              </div>
            ) : null}

            {state.investorMeetings.length === 0 ? (
              <div className="py-4">
                <PanelEmptyBlock
                  title={dict.common.states.emptyTitle}
                  subtitle={dict.common.states.emptySubtitle}
                />
              </div>
            ) : (
              <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
                {state.investorMeetings.map((mtg) => {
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
                          onClick={() => cancelInvestorMeeting(mtg.id)}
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

          {/* Request Meeting Modal (1:1 identical form UX to Client Meetings) */}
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
                    onSubmit={handleBookSession}
                    noValidate
                    className="flex flex-col gap-5 p-5"
                  >
                    <PanelField
                      label={cd.modeLabel}
                      required
                      errorKey={sessionErrors.mode}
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
                        id="inv-mtg-date"
                        label={cd.dateLabel}
                        required
                        errorKey={sessionErrors.date}
                        validationDict={dict.validation}
                      >
                        <input
                          id="inv-mtg-date"
                          type="text"
                          dir="ltr"
                          value={sessionDate}
                          onChange={(e) =>
                            setSessionDate(normalizeDigits(e.target.value))
                          }
                          placeholder="1404/09/25"
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate tabular-nums'
                          )}
                        />
                      </PanelField>

                      <PanelField
                        id="inv-mtg-slot"
                        label={cd.timeSlotLabel}
                        required
                        errorKey={sessionErrors.timeSlot}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="inv-mtg-slot"
                          value={sessionSlot}
                          onChange={(val) => setSessionSlot(val)}
                          className="bidi-isolate tabular-nums"
                          options={MEETING_TIME_SLOTS.map((slot) => ({
                            value: slot,
                            label: slot,
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelField
                      id="inv-mtg-topic"
                      label={cd.topicLabel}
                      required
                      errorKey={sessionErrors.topic}
                      validationDict={dict.validation}
                    >
                      <input
                        id="inv-mtg-topic"
                        type="text"
                        value={sessionTopic}
                        onChange={(e) => setSessionTopic(e.target.value)}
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
