'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bookmark,
  CalendarCheck,
  Check,
  Compass,
  ExternalLink,
  GraduationCap,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import type {
  SoftwareId,
  SoftwareProficiencyDesigner,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  DEMO_EXISTING_ROLE_DATA,
  MOCK_DESIGNER_CALLS,
  MOCK_STUDENT_TRACKS,
  MOCK_STUDENT_VISITS,
  MOCK_VISITOR_EVENTS,
  MOCK_VISITOR_SAVED_ITEMS,
  pickText,
} from '@/lib/panel/mocks/panel-mocks';
import type { ValidationErrorKey } from '@/lib/panel/schemas/panel-schemas';
import {
  removeVisitorSavedItem,
  restoreVisitorSavedItems,
  toggleDesignerCallApplication,
  toggleStudentVisitRegistration,
  toggleVisitorEventRsvp,
  updateDesignerLinks,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_CARD_HOVER_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelEmptyBlock,
  PanelField,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

/* ============================================================================
   4. DESIGNER & SPECIALIST DASHBOARD
   ============================================================================ */

export type DesignerSectionId = 'overview' | 'skillsMatrix' | 'calls';

export function DesignerDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: DesignerSectionId;
}) {
  const designer = state.roleData.designer ?? DEMO_EXISTING_ROLE_DATA.designer;
  const dd = dict.workspace.designer;

  const [portfolioUrl, setPortfolioUrl] = useState(designer.portfolioUrl ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(designer.websiteUrl ?? '');
  const [urlError, setUrlError] = useState<ValidationErrorKey | undefined>(
    undefined
  );
  const [linksSaved, setLinksSaved] = useState(false);

  const handleSaveLinks = (event: FormEvent) => {
    event.preventDefault();
    setLinksSaved(false);
    const trimmedPortfolio = portfolioUrl.trim();
    const trimmedWebsite = websiteUrl.trim();
    if (trimmedPortfolio && !/^(https?:\/\/)?.+\..+/.test(trimmedPortfolio)) {
      setUrlError('invalidUrl');
      return;
    }
    if (trimmedWebsite && !/^(https?:\/\/)?.+\..+/.test(trimmedWebsite)) {
      setUrlError('invalidUrl');
      return;
    }
    setUrlError(undefined);
    updateDesignerLinks({
      portfolioUrl: trimmedPortfolio,
      websiteUrl: trimmedWebsite,
    });
    setLinksSaved(true);
  };

  const showAll = activeSection === 'overview';
  const isVerified = state.completedRoles.includes('designer');

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* Verification & Portfolio Summary */}
      {showAll || activeSection === 'skillsMatrix' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-designer-skills"
            title={dict.workspace.nav.skillsMatrix}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[var(--grid-line)] pb-6 desktop:flex-row desktop:items-center">
            <div className="space-y-1 text-start">
              <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                {dd.verificationTitle}
              </p>
              <h2 className="flex items-center gap-2 text-[clamp(1rem,2.4vw,1.125rem)] font-medium text-[var(--ink-primary)]">
                <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  {isVerified
                    ? dd.verificationStatusApproved
                    : dd.verificationStatusPending}
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
              <span>
                {designer.professionalTitle
                  ? dict.options.designerTitles[designer.professionalTitle]
                  : designer.companyName || dict.options.entityTypes[designer.entityType]}
              </span>
              {designer.experienceYears ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {dict.options.designerExperience[designer.experienceYears]}
                  </span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <span>{dict.options.designerProjectCounts[designer.projectCount]}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 desktop:grid-cols-12">
            {/* Software Proficiency Matrix */}
            <div className="space-y-4 desktop:col-span-7">
              <div className="space-y-1 text-start">
                <h3 className="text-[16px] font-medium text-[var(--ink-primary)]">
                  {dd.matrixTitle}
                </h3>
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  {dd.matrixSubtitle}
                </p>
              </div>

              <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
                {designer.softwares.map((sw: SoftwareId) => {
                  const prof = designer.softwareProficiency[sw] as
                    | SoftwareProficiencyDesigner
                    | undefined;
                  const levelBars =
                    prof === 'professional'
                      ? 4
                      : prof === 'advanced'
                        ? 3
                        : prof === 'intermediate'
                          ? 2
                          : 1;
                  return (
                    <div
                      key={sw}
                      className={cn(
                        'flex items-center justify-between gap-4 px-4 py-3',
                        PANEL_CARD_HOVER_CLASS
                      )}
                    >
                      <span
                        dir="ltr"
                        className="bidi-isolate text-[13px] font-medium text-[var(--ink-primary)]"
                      >
                        {dict.options.softwares[sw]}
                      </span>

                      <div className="flex items-center gap-3">
                        <span className="text-[12px] text-[var(--ink-secondary)]">
                          {prof ? dict.options.designerProficiency[prof] : '—'}
                        </span>
                        <div className="flex items-center gap-1" aria-hidden="true">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={cn(
                                'h-2 w-4 rounded-[2px]',
                                step <= levelBars
                                  ? 'bg-[var(--ink-primary)]'
                                  : 'bg-[var(--grid-line-strong)]'
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Portfolio & Professional Links */}
            <form
              onSubmit={handleSaveLinks}
              noValidate
              className="flex flex-col gap-4 rounded-[4px] border border-[var(--grid-line)] p-5 desktop:col-span-5"
            >
              <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
                {dd.portfolioHeading}
              </h3>

              <PanelField
                id="des-dash-portfolio"
                label={dict.fields.portfolioUrl}
                optionalLabel={dict.common.optionalTag}
                errorKey={urlError}
                validationDict={dict.validation}
              >
                <input
                  id="des-dash-portfolio"
                  type="url"
                  dir="ltr"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className={cn(PANEL_INPUT_CLASS, 'bidi-isolate')}
                />
              </PanelField>

              <PanelField
                id="des-dash-website"
                label={dict.fields.websiteUrl}
                optionalLabel={dict.common.optionalTag}
                validationDict={dict.validation}
              >
                <input
                  id="des-dash-website"
                  type="url"
                  dir="ltr"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className={cn(PANEL_INPUT_CLASS, 'bidi-isolate')}
                />
              </PanelField>

              {linksSaved ? (
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-primary)]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.common.saveChanges}</span>
                </p>
              ) : null}

              <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                {portfolioUrl ? (
                  <a
                    href={portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dict.common.viewDetails}</span>
                  </a>
                ) : (
                  <span />
                )}
                <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                  {dd.portfolioSaveCta}
                </button>
              </div>
            </form>
          </div>
          </section>
        </div>
      ) : null}

      {/* Open Project Collaboration Calls */}
      {showAll || activeSection === 'calls' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-designer-calls"
            title={dd.callsTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-5 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {dd.callsSubtitle}
            </p>

          <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
            {MOCK_DESIGNER_CALLS.map((call) => {
              const applied = state.designerAppliedCallIds.includes(call.id);
              return (
                <article
                  key={call.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-5 text-start desktop:flex-row desktop:items-center',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                      <span dir="ltr" className="bidi-isolate tabular-nums font-medium">
                        {call.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="bidi-isolate">
                        {call.requiredTools.join(' / ')}
                      </span>
                    </div>
                    <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                      {pickText(call.title, locale)}
                    </h3>
                    <p className="text-[13px] text-[var(--ink-secondary)]">
                      {pickText(call.scope, locale)}
                    </p>
                    <p className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--ink-muted)]">
                      <span>
                        {dd.deadlineLabel}:{' '}
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {call.deadline}
                        </span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {dd.feeLabel}: {pickText(call.feeRange, locale)}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleDesignerCallApplication(call.id)}
                    className={cn(
                      applied
                        ? PANEL_SECONDARY_BTN_CLASS
                        : PANEL_PRIMARY_BTN_CLASS,
                      'shrink-0'
                    )}
                  >
                    {applied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{dd.appliedLabel}</span>
                      </>
                    ) : (
                      <span>{dd.applyCallCta}</span>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
   5. STUDENT DASHBOARD
   ============================================================================ */

export type StudentSectionId = 'overview' | 'learningPath' | 'scientificVisits';

export function StudentDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: StudentSectionId;
}) {
  const student = state.roleData.student ?? DEMO_EXISTING_ROLE_DATA.student;
  const sd = dict.workspace.student;
  const [cityFilter, setCityFilter] = useState<string>('all');

  const cities = useMemo(() => {
    const map = new Map<string, string>();
    for (const visit of MOCK_STUDENT_VISITS) {
      map.set(visit.city.en, pickText(visit.city, locale));
    }
    return Array.from(map.entries());
  }, [locale]);

  const filteredVisits = useMemo(() => {
    if (cityFilter === 'all') return MOCK_STUDENT_VISITS;
    return MOCK_STUDENT_VISITS.filter((v) => v.city.en === cityFilter);
  }, [cityFilter]);

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* Learning Path & Skill Upgrade */}
      {showAll || activeSection === 'learningPath' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-student-path"
            title={sd.pathTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <div className="mb-6 flex flex-col justify-between gap-3 desktop:flex-row desktop:items-end">
              <p className="text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {sd.pathSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>{student.university}</span>
                <span aria-hidden="true">·</span>
                <span>{dict.options.studentDegrees[student.degree]}</span>
              </div>
            </div>

          <div className="mb-5 flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
            <span className="text-[var(--ink-muted)]">{sd.interestsHeading}:</span>
            {student.specialtyInterests.map((interest, idx) => (
              <span key={interest} className="inline-flex items-center gap-2">
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <span className="font-medium text-[var(--ink-primary)]">
                  {dict.options.studentSpecialtyInterests[interest]}
                </span>
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] desktop:grid-cols-3">
            {MOCK_STUDENT_TRACKS.map((track) => (
              <article
                key={track.id}
                className={cn(
                  'flex flex-col justify-between gap-4 bg-[var(--bg-canvas)] p-5 text-start',
                  PANEL_CARD_HOVER_CLASS
                )}
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                    {pickText(track.level, locale)}
                  </p>
                  <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium leading-[1.45] text-[var(--ink-primary)]">
                    {pickText(track.title, locale)}
                  </h3>
                </div>
                <p className="border-t border-[var(--grid-line)] pt-3 text-[12px] text-[var(--ink-secondary)]">
                  {pickText(track.duration, locale)}
                </p>
              </article>
            ))}
          </div>
          </section>
        </div>
      ) : null}

      {/* Scientific Visits & Architecture Camps */}
      {showAll || activeSection === 'scientificVisits' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-student-visits"
            title={sd.visitsTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <p className="text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {sd.visitsSubtitle}
              </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCityFilter('all')}
                className={cn(
                  'h-9 cursor-pointer rounded-[4px] border px-3 text-[12px] whitespace-nowrap transition-colors',
                  cityFilter === 'all'
                    ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                    : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                )}
              >
                {dict.common.allFilter}
              </button>
              {cities.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCityFilter(key)}
                  className={cn(
                    'h-9 cursor-pointer rounded-[4px] border px-3 text-[12px] whitespace-nowrap transition-colors',
                    cityFilter === key
                      ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                      : 'border-[var(--grid-line)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredVisits.length === 0 ? (
            <PanelEmptyBlock
              title={dict.common.states.emptyTitle}
              subtitle={dict.common.states.emptySubtitle}
              actionLabel={dict.common.allFilter}
              onAction={() => setCityFilter('all')}
            />
          ) : (
            <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
              {filteredVisits.map((visit) => {
                const isRegistered = state.studentRegisteredVisitIds.includes(
                  visit.id
                );
                const liveSeats = Math.max(
                  0,
                  visit.seatsLeft - (isRegistered ? 1 : 0)
                );
                return (
                  <article
                    key={visit.id}
                    className={cn(
                      'flex flex-col justify-between gap-4 p-5 text-start desktop:flex-row desktop:items-center',
                      PANEL_CARD_HOVER_CLASS
                    )}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                        <span dir="ltr" className="bidi-isolate tabular-nums font-medium">
                          {visit.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {pickText(visit.city, locale)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{pickText(visit.topic, locale)}</span>
                      </div>

                      <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                        {pickText(visit.title, locale)}
                      </h3>

                      <p className="flex flex-wrap items-center gap-3 text-[12px] text-[var(--ink-secondary)]">
                        <span dir="ltr" className="bidi-isolate tabular-nums">
                          {visit.date}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {sd.seatsLeftLabel}:{' '}
                          <strong
                            dir="ltr"
                            className="bidi-isolate tabular-nums text-[var(--ink-primary)]"
                          >
                            {liveSeats}
                          </strong>
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStudentVisitRegistration(visit.id)}
                      className={cn(
                        isRegistered
                          ? PANEL_SECONDARY_BTN_CLASS
                          : PANEL_PRIMARY_BTN_CLASS,
                        'shrink-0'
                      )}
                    >
                      {isRegistered ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>{sd.cancelRegistrationCta}</span>
                        </>
                      ) : (
                        <>
                          <Compass className="h-4 w-4" aria-hidden="true" />
                          <span>{sd.registerVisitCta}</span>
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
    </div>
  );
}

/* ============================================================================
   6. VISITOR DASHBOARD
   ============================================================================ */

export type VisitorSectionId = 'overview' | 'savedLibrary' | 'eventsCalendar';

export function VisitorDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: VisitorSectionId;
}) {
  const visitor = state.roleData.visitor ?? DEMO_EXISTING_ROLE_DATA.visitor;
  const vd = dict.workspace.visitor;

  const savedItems = useMemo(
    () =>
      MOCK_VISITOR_SAVED_ITEMS.filter((item) =>
        state.visitorSavedIds.includes(item.id)
      ),
    [state.visitorSavedIds]
  );

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* Personal Saved Library */}
      {showAll || activeSection === 'savedLibrary' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-visitor-library"
            title={vd.libraryTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-5 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {vd.librarySubtitle}
            </p>

          {savedItems.length === 0 ? (
            <PanelEmptyBlock
              title={dict.common.states.emptyTitle}
              subtitle={dict.common.states.emptySubtitle}
              actionLabel={vd.restoreSampleCta}
              onAction={restoreVisitorSavedItems}
            />
          ) : (
            <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
              {savedItems.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-4 text-start sm:flex-row sm:items-center',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Bookmark
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--ink-primary)] hover:text-[var(--brand-text-hover)]"
                      >
                        <span>{pickText(item.title, locale)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <p className="text-[12px] text-[var(--ink-muted)]">
                        {pickText(item.meta, locale)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeVisitorSavedItem(item.id)}
                    className={cn(PANEL_SECONDARY_BTN_CLASS, 'h-9 shrink-0 px-3 text-[12px]')}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{vd.removeSavedCta}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {savedItems.length > 0 &&
          savedItems.length < MOCK_VISITOR_SAVED_ITEMS.length ? (
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={restoreVisitorSavedItems}
                className={cn(PANEL_SECONDARY_BTN_CLASS, 'h-9 px-3 text-[12px]')}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{vd.restoreSampleCta}</span>
              </button>
            </div>
          ) : null}
          </section>
        </div>
      ) : null}

      {/* Architecture Events & Exhibitions Calendar */}
      {showAll || activeSection === 'eventsCalendar' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-visitor-events"
            title={vd.eventsTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <div className="mb-5 space-y-2 text-start">
              <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {vd.eventsSubtitle}
              </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[12px] text-[var(--ink-secondary)]">
              <span className="text-[var(--ink-muted)]">
                {vd.matchedInterestsLabel}:
              </span>
              {visitor.architectureInterests.map((interest, idx) => (
                <span key={interest} className="inline-flex items-center gap-2">
                  {idx > 0 ? <span aria-hidden="true">·</span> : null}
                  <span className="font-medium text-[var(--ink-primary)]">
                    {dict.options.visitorInterests[interest]}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
            {MOCK_VISITOR_EVENTS.map((ev) => {
              const saved = state.visitorRsvpEventIds.includes(ev.id);
              return (
                <article
                  key={ev.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-5 text-start desktop:flex-row desktop:items-center',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-[var(--ink-muted)]">
                      {pickText(ev.interestTag, locale)}
                    </p>
                    <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                      {pickText(ev.title, locale)}
                    </h3>
                    <p className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
                      <span dir="ltr" className="bidi-isolate tabular-nums">
                        {ev.date}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(ev.venue, locale)}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVisitorEventRsvp(ev.id)}
                    className={cn(
                      saved ? PANEL_SECONDARY_BTN_CLASS : PANEL_PRIMARY_BTN_CLASS,
                      'shrink-0'
                    )}
                  >
                    {saved ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{vd.rsvpedLabel}</span>
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                        <span>{vd.rsvpCta}</span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
