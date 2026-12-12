'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Calendar,
  Check,
  Download,
  FileBarChart2,
  PencilLine,
  Search,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import { getOnboardingStepPath } from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  DEMO_EXISTING_ROLE_DATA,
  MEETING_TIME_SLOTS,
  MOCK_FEASIBILITY_REPORTS,
  MOCK_INVESTOR_OPPORTUNITIES,
  pickText,
  type FeasibilityReportItem,
} from '@/lib/panel/mocks/panel-mocks';
import {
  extractZodFieldErrors,
  meetingBookingSchema,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  bookPanelMeeting,
  toggleInvestorOpportunity,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_CARD_HOVER_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelField,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type InvestorSectionId =
  | 'overview'
  | 'profile'
  | 'opportunities'
  | 'feasibility';

function downloadFeasibilityReport(
  report: FeasibilityReportItem,
  locale: Locale
): void {
  if (typeof window === 'undefined') return;
  const content = [
    `RASMAN ECONOMIC FEASIBILITY BRIEF`,
    `Code: ${report.code}`,
    `Title: ${pickText(report.title, locale)}`,
    `Projected IRR: ${report.irrPercent}`,
    `Payback Period: ${pickText(report.paybackPeriod, locale)}`,
    `Updated: ${report.updatedAt}`,
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.code.toLowerCase()}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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

  const [query, setQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState<string>('all');

  /* Quick Rasman Investment Review Session booking */
  const [sessionDate, setSessionDate] = useState('1404/09/27');
  const [sessionSlot, setSessionSlot] = useState(MEETING_TIME_SLOTS[1]);
  const [sessionTopic, setSessionTopic] = useState('');
  const [sessionErrors, setSessionErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [sessionBooked, setSessionBooked] = useState(false);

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
      mode: 'online',
      date: sessionDate,
      timeSlot: sessionSlot,
      topic: sessionTopic,
    });
    if (!parsed.success) {
      setSessionErrors(extractZodFieldErrors(parsed.error));
      return;
    }
    setSessionErrors({});
    bookPanelMeeting({
      mode: 'online',
      date: parsed.data.date,
      timeSlot: parsed.data.timeSlot,
      topic: parsed.data.topic,
    });
    setSessionTopic('');
    setSessionBooked(true);
  };

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) EDITABLE INVESTMENT PROFILE SUMMARY */}
      {showAll || activeSection === 'profile' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-investor-profile"
            title={idict.profileTitle}
            action={
              <Link
                href={getOnboardingStepPath('investor', 2)}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{idict.editProfileCta}</span>
              </Link>
            }
            mobileAction={
              <Link
                href={getOnboardingStepPath('investor', 2)}
                aria-label={idict.editProfileCta}
                className={PANEL_MOBILE_STICKY_ACTION_CLASS}
              >
                <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
              </Link>
            }
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {idict.profileSubtitle}
            </p>

          <dl className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2 desktop:grid-cols-4">
            <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
              <dt className="text-[11px] text-[var(--ink-muted)]">
                {dict.fields.capitalRange}
              </dt>
              <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                {dict.options.investorCapitalRanges[investorData.capitalRange]}
              </dd>
            </div>
            <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
              <dt className="text-[11px] text-[var(--ink-muted)]">
                {dict.fields.capitalType}
              </dt>
              <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                {dict.options.investorCapitalTypes[investorData.capitalType]}
              </dd>
            </div>
            <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
              <dt className="text-[11px] text-[var(--ink-muted)]">
                {dict.fields.timeHorizon}
              </dt>
              <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                {dict.options.investorHorizons[investorData.timeHorizon]}
              </dd>
            </div>
            <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
              <dt className="text-[11px] text-[var(--ink-muted)]">
                {dict.fields.investorDesiredRole}
              </dt>
              <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                {dict.options.investorRoles[investorData.desiredRole]}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-muted)]">
              {dict.fields.investorSectors}:
            </span>
            {investorData.sectors.map((sec, idx) => (
              <span key={sec} className="inline-flex items-center gap-2">
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <span className="font-medium text-[var(--ink-primary)]">
                  {dict.options.investorSectors[sec]}
                </span>
              </span>
            ))}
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
                    'h-9 cursor-pointer rounded-[4px] border px-3 text-[12px] whitespace-nowrap transition-colors',
                    sectorFilter === 'all'
                      ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                      : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
                      'h-9 cursor-pointer rounded-[4px] border px-3 text-[12px] whitespace-nowrap transition-colors',
                      sectorFilter === key
                        ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
            <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
              {filteredOpportunities.map((opp) => {
                const isShortlisted = state.investorShortlistIds.includes(opp.id);
                return (
                  <article
                    key={opp.id}
                    className={cn(
                      'flex flex-col justify-between gap-5 p-5 text-start desktop:flex-row desktop:items-center',
                      PANEL_CARD_HOVER_CLASS
                    )}
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                        <span dir="ltr" className="bidi-isolate tabular-nums font-medium">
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

      {/* 3) FEASIBILITY REPORTS & REVIEW SESSION BOOKING */}
      {showAll || activeSection === 'feasibility' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-investor-feasibility"
            title={idict.feasibilityTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {idict.feasibilitySubtitle}
            </p>

          <div className="grid grid-cols-1 gap-8 desktop:grid-cols-12">
            <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)] desktop:col-span-7">
              {MOCK_FEASIBILITY_REPORTS.map((rep) => (
                <div
                  key={rep.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-4 text-start sm:flex-row sm:items-center',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <div className="flex items-start gap-3">
                    <FileBarChart2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                        {pickText(rep.title, locale)}
                      </p>
                      <p className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {rep.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          IRR {rep.irrPercent}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pickText(rep.paybackPeriod, locale)}</span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {rep.updatedAt}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadFeasibilityReport(rep, locale)}
                    className={cn(PANEL_SECONDARY_BTN_CLASS, 'shrink-0')}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.common.download}</span>
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleBookSession}
              noValidate
              className="flex flex-col gap-4 rounded-[4px] border border-[var(--grid-line)] p-5 desktop:col-span-5"
            >
              <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                {idict.requestMeetingCta}
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <PanelField
                  id="inv-mtg-date"
                  label={dict.workspace.client.dateLabel}
                  required
                  errorKey={sessionErrors.date}
                  validationDict={dict.validation}
                >
                  <input
                    id="inv-mtg-date"
                    type="text"
                    dir="ltr"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className={cn(PANEL_INPUT_CLASS, 'bidi-isolate tabular-nums')}
                  />
                </PanelField>
                <PanelField
                  id="inv-mtg-slot"
                  label={dict.workspace.client.timeSlotLabel}
                  required
                  errorKey={sessionErrors.timeSlot}
                  validationDict={dict.validation}
                >
                  <select
                    id="inv-mtg-slot"
                    dir="ltr"
                    value={sessionSlot}
                    onChange={(e) => setSessionSlot(e.target.value)}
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
                id="inv-mtg-topic"
                label={dict.workspace.client.topicLabel}
                required
                errorKey={sessionErrors.topic}
                validationDict={dict.validation}
              >
                <input
                  id="inv-mtg-topic"
                  type="text"
                  value={sessionTopic}
                  onChange={(e) => setSessionTopic(e.target.value)}
                  placeholder={dict.workspace.client.topicPlaceholder}
                  className={PANEL_INPUT_CLASS}
                />
              </PanelField>

              {sessionBooked ? (
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-primary)]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.workspace.client.meetingBookedToast}</span>
                </p>
              ) : null}

              <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>{idict.requestMeetingCta}</span>
              </button>
            </form>
          </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
