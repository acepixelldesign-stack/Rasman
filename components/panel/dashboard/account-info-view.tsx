'use client';

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Camera,
  Check,
  PencilLine,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { PanelRoleId } from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  updatePanelAvatar,
  updatePanelProfileDetails,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_CARD_HOVER_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PANEL_TEXTAREA_CLASS,
  PanelField,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

interface DetailRow {
  readonly key: string;
  readonly label: string;
  readonly displayValue: string;
  readonly editableText?: boolean;
  readonly multiline?: boolean;
  readonly dirLtr?: boolean;
}

function resizeAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read error'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function formatMapValue(
  raw: unknown,
  optionMap?: Readonly<Record<string, string>>
): string {
  if (raw === undefined || raw === null || raw === '') return '—';
  if (Array.isArray(raw)) {
    if (raw.length === 0) return '—';
    return raw
      .map((item) => (optionMap ? optionMap[String(item)] ?? String(item) : String(item)))
      .join(' · ');
  }
  const str = String(raw);
  return optionMap ? optionMap[str] ?? str : str;
}

function buildRoleDetailRows(
  role: PanelRoleId,
  rawData: Record<string, unknown>,
  dict: PanelDictionary
): readonly DetailRow[] {
  const f = dict.fields;
  const o = dict.options;

  if (role === 'client') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province), editableText: true },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city), editableText: true },
      ...(rawData.entityType === 'legal'
        ? [
            { key: 'companyName', label: f.companyName, displayValue: formatMapValue(rawData.companyName), editableText: true },
            { key: 'nationalId', label: f.nationalId, displayValue: formatMapValue(rawData.nationalId), editableText: true, dirLtr: true },
            { key: 'representativeName', label: f.representativeName, displayValue: formatMapValue(rawData.representativeName), editableText: true },
          ]
        : []),
      { key: 'projectTypes', label: f.projectTypes, displayValue: formatMapValue(rawData.projectTypes, o.clientProjectTypes) },
      { key: 'projectCountry', label: f.country, displayValue: formatMapValue(rawData.projectCountry), editableText: true },
      { key: 'projectProvince', label: f.province, displayValue: formatMapValue(rawData.projectProvince), editableText: true },
      { key: 'projectCity', label: f.city, displayValue: formatMapValue(rawData.projectCity), editableText: true },
      { key: 'projectDistrict', label: f.district, displayValue: formatMapValue(rawData.projectDistrict), editableText: true },
      { key: 'siteStatus', label: f.siteStatus, displayValue: formatMapValue(rawData.siteStatus, o.clientSiteStatuses) },
      { key: 'landAreaSqm', label: f.landAreaSqm, displayValue: formatMapValue(rawData.landAreaSqm), editableText: true, dirLtr: true },
      { key: 'targetFloorAreaSqm', label: f.targetFloorAreaSqm, displayValue: formatMapValue(rawData.targetFloorAreaSqm), editableText: true, dirLtr: true },
      { key: 'targetFloors', label: f.targetFloors, displayValue: formatMapValue(rawData.targetFloors), editableText: true, dirLtr: true },
      { key: 'propertyState', label: f.propertyState, displayValue: formatMapValue(rawData.propertyState, o.clientPropertyStates) },
      { key: 'projectStage', label: f.projectStage, displayValue: formatMapValue(rawData.projectStage, o.clientProjectStages) },
      { key: 'servicesNeeded', label: f.servicesNeeded, displayValue: formatMapValue(rawData.servicesNeeded, o.clientServices) },
      { key: 'startTimeline', label: f.startTimeline, displayValue: formatMapValue(rawData.startTimeline, o.clientStartTimes) },
      { key: 'collaborationMode', label: f.collaborationMode, displayValue: formatMapValue(rawData.collaborationMode, o.clientCollaborations) },
      { key: 'budgetRange', label: f.budgetRange, displayValue: formatMapValue(rawData.budgetRange, o.clientBudgets) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), editableText: true, multiline: true },
    ];
  }

  if (role === 'landowner') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province), editableText: true },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city), editableText: true },
      { key: 'district', label: f.district, displayValue: formatMapValue(rawData.district), editableText: true },
      { key: 'propertyType', label: f.propertyType, displayValue: formatMapValue(rawData.propertyType, o.landownerPropertyTypes) },
      { key: 'currentLandUse', label: f.currentLandUse, displayValue: formatMapValue(rawData.currentLandUse, o.landownerLandUses) },
      { key: 'totalLandAreaSqm', label: f.totalLandAreaSqm, displayValue: formatMapValue(rawData.totalLandAreaSqm), editableText: true, dirLtr: true },
      { key: 'existingBuiltAreaSqm', label: f.existingBuiltAreaSqm, displayValue: formatMapValue(rawData.existingBuiltAreaSqm), editableText: true, dirLtr: true },
      { key: 'existingFloors', label: f.existingFloors, displayValue: formatMapValue(rawData.existingFloors), editableText: true, dirLtr: true },
      { key: 'currentState', label: f.currentState, displayValue: formatMapValue(rawData.currentState, o.landownerCurrentStates) },
      { key: 'accessType', label: f.accessType, displayValue: formatMapValue(rawData.accessType, o.landownerAccess) },
      { key: 'registrationGoals', label: f.registrationGoals, displayValue: formatMapValue(rawData.registrationGoals, o.landownerGoals) },
      { key: 'cooperationTypes', label: f.cooperationTypes, displayValue: formatMapValue(rawData.cooperationTypes, o.landownerCooperations) },
      { key: 'estimatedValue', label: f.estimatedValue, displayValue: formatMapValue(rawData.estimatedValue), editableText: true },
      { key: 'ownershipStatus', label: f.ownershipStatus, displayValue: formatMapValue(rawData.ownershipStatus, o.ownershipStatuses) },
      { key: 'preferredContactMethod', label: f.preferredContactMethod, displayValue: formatMapValue(rawData.preferredContactMethod, o.contactMethods) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), editableText: true, multiline: true },
    ];
  }

  if (role === 'investor') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province), editableText: true },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city), editableText: true },
      { key: 'sectors', label: f.investorSectors, displayValue: formatMapValue(rawData.sectors, o.investorSectors) },
      { key: 'preferredGeoScopes', label: f.preferredGeoScopes, displayValue: formatMapValue(rawData.preferredGeoScopes, o.investorGeoScopes) },
      { key: 'activityType', label: f.investorActivityType, displayValue: formatMapValue(rawData.activityType, o.investorActivityTypes) },
      { key: 'desiredRole', label: f.investorDesiredRole, displayValue: formatMapValue(rawData.desiredRole, o.investorRoles) },
      { key: 'capitalRange', label: f.capitalRange, displayValue: formatMapValue(rawData.capitalRange, o.investorCapitalRanges) },
      { key: 'capitalType', label: f.capitalType, displayValue: formatMapValue(rawData.capitalType, o.investorCapitalTypes) },
      { key: 'primaryGoals', label: f.primaryGoals, displayValue: formatMapValue(rawData.primaryGoals, o.investorGoals) },
      { key: 'timeHorizon', label: f.timeHorizon, displayValue: formatMapValue(rawData.timeHorizon, o.investorHorizons) },
      { key: 'servicesFromRasman', label: f.servicesFromRasman, displayValue: formatMapValue(rawData.servicesFromRasman, o.investorServices) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), editableText: true, multiline: true },
    ];
  }

  if (role === 'designer') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'professionalTitle', label: f.professionalTitle, displayValue: formatMapValue(rawData.professionalTitle, o.designerTitles) },
      { key: 'fieldSpecialty', label: f.fieldSpecialty, displayValue: formatMapValue(rawData.fieldSpecialty), editableText: true },
      { key: 'degree', label: f.degree, displayValue: formatMapValue(rawData.degree, o.designerDegrees) },
      { key: 'experienceYears', label: f.experienceYears, displayValue: formatMapValue(rawData.experienceYears, o.designerExperience) },
      { key: 'workStatus', label: f.workStatus, displayValue: formatMapValue(rawData.workStatus, o.designerWorkStatus) },
      { key: 'softwares', label: f.softwares, displayValue: formatMapValue(rawData.softwares, o.softwares) },
      { key: 'specialties', label: f.designerSpecialties, displayValue: formatMapValue(rawData.specialties, o.designerSpecialties) },
      { key: 'portfolioUrl', label: f.portfolioUrl, displayValue: formatMapValue(rawData.portfolioUrl), editableText: true, dirLtr: true },
      { key: 'websiteUrl', label: f.websiteUrl, displayValue: formatMapValue(rawData.websiteUrl), editableText: true, dirLtr: true },
      { key: 'projectCount', label: f.projectCount, displayValue: formatMapValue(rawData.projectCount, o.designerProjectCounts) },
    ];
  }

  if (role === 'student') {
    return [
      { key: 'university', label: f.university, displayValue: formatMapValue(rawData.university), editableText: true },
      { key: 'major', label: f.major, displayValue: formatMapValue(rawData.major), editableText: true },
      { key: 'degree', label: f.degree, displayValue: formatMapValue(rawData.degree, o.studentDegrees) },
      { key: 'academicTerm', label: f.academicTerm, displayValue: formatMapValue(rawData.academicTerm), editableText: true },
      { key: 'softwares', label: f.softwares, displayValue: formatMapValue(rawData.softwares, o.softwares) },
      { key: 'skillNeeds', label: f.skillNeeds, displayValue: formatMapValue(rawData.skillNeeds, o.studentSkillNeeds) },
      { key: 'visitInterest', label: f.visitInterest, displayValue: formatMapValue(rawData.visitInterest, o.studentVisitInterests) },
      { key: 'specialtyInterests', label: f.specialtyInterests, displayValue: formatMapValue(rawData.specialtyInterests, o.studentSpecialtyInterests) },
    ];
  }

  return [
    { key: 'profession', label: f.visitorProfession, displayValue: formatMapValue(rawData.profession, o.visitorProfessions) },
    { key: 'studyField', label: f.studyField, displayValue: formatMapValue(rawData.studyField), editableText: true },
    { key: 'lastDegree', label: f.lastDegree, displayValue: formatMapValue(rawData.lastDegree), editableText: true },
    { key: 'architectureInterests', label: f.visitorInterests, displayValue: formatMapValue(rawData.architectureInterests, o.visitorInterests) },
    { key: 'motivations', label: f.visitorMotivations, displayValue: formatMapValue(rawData.motivations, o.visitorMotivations) },
  ];
}

export function AccountInfoView({
  activeRole,
  dict,
  state,
}: {
  readonly activeRole: PanelRoleId;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
}) {
  const ai = dict.workspace.accountInfo;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const rawRoleData = useMemo(
    () => (state.roleData[activeRole] ?? {}) as Record<string, unknown>,
    [state.roleData, activeRole]
  );

  const detailRows = useMemo(
    () => buildRoleDetailRows(activeRole, rawRoleData, dict),
    [activeRole, rawRoleData, dict]
  );

  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [fullName, setFullName] = useState(state.fullName);
  const [phone, setPhone] = useState(state.phone);
  const [email, setEmail] = useState(state.email);
  const [roleDraft, setRoleDraft] = useState<Record<string, string>>({});

  const startEditing = () => {
    setSavedNotice(false);
    setFullName(state.fullName);
    setPhone(state.phone);
    setEmail(state.email);
    const nextDraft: Record<string, string> = {};
    for (const row of detailRows) {
      if (row.editableText) {
        const val = rawRoleData[row.key];
        nextDraft[row.key] = typeof val === 'string' ? val : '';
      }
    }
    setRoleDraft(nextDraft);
    setIsEditing(true);
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return;
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      updatePanelAvatar(dataUrl);
      setSavedNotice(true);
    } catch {
      // Ignore invalid image files
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const rolePatch: Record<string, unknown> = { ...roleDraft };
    if (fullName.trim()) {
      rolePatch.fullName = fullName.trim();
    }
    if (email.trim()) {
      rolePatch.email = email.trim();
    }
    if (phone.trim()) {
      rolePatch.phone = phone.trim();
    }
    updatePanelProfileDetails({
      fullName,
      phone,
      email,
      role: activeRole,
      rolePatch,
    });
    setIsEditing(false);
    setSavedNotice(true);
  };

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* Mobile Sticky Subbar & Desktop 84px Header */}
      <PanelTabHeader
        stickyId="panel-account-info"
        title={ai.title}
        action={
          !isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              className={PANEL_SECONDARY_BTN_CLASS}
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ai.editCta}</span>
            </button>
          ) : undefined
        }
        mobileAction={
          !isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              aria-label={ai.editCta}
              className={PANEL_MOBILE_STICKY_ACTION_CLASS}
            >
              <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
            </button>
          ) : undefined
        }
      />

      {/* Profile Avatar Card & Saved Notice */}
      <section className="px-4 py-6 desktop:px-8 desktop:py-8">
        {savedNotice ? (
          <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] px-4 py-3 text-start text-[13px] text-[var(--ink-primary)]">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{ai.savedToast}</span>
          </div>
        ) : null}

        {/* Profile Avatar Card */}
        <div
          className={cn(
            'flex flex-col items-start justify-between gap-5 rounded-[4px] border border-[var(--grid-line)] p-5 sm:flex-row sm:items-center',
            PANEL_CARD_HOVER_CLASS
          )}
        >
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--grid-line)] bg-[var(--surface-hover)]">
              {state.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={state.avatarUrl}
                  alt={state.fullName || ai.avatarHeading}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[var(--ink-secondary)]">
                  <User className="h-6 w-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="space-y-1 text-start">
              <h2 className="text-[14px] font-medium text-[var(--ink-primary)]">
                {ai.avatarHeading}
              </h2>
              <p className="text-[12px] text-[var(--ink-muted)]">
                {ai.avatarHint}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={PANEL_SECONDARY_BTN_CLASS}
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {state.avatarUrl ? ai.changeAvatarCta : ai.uploadAvatarCta}
              </span>
            </button>
            {state.avatarUrl ? (
              <button
                type="button"
                onClick={() => {
                  updatePanelAvatar('');
                  setSavedNotice(true);
                }}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ai.removeAvatarCta}</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Identity & Submitted Role Registration Details */}
      <form onSubmit={handleSave} className="flex flex-col divide-y divide-[var(--grid-line)]">
        {/* Identity Section */}
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <h2 className="mb-5 text-start text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
            {ai.identityHeading}
          </h2>

          {isEditing ? (
            <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
              <PanelField
                id="acc-fullName"
                label={dict.fields.fullName}
                validationDict={dict.validation}
              >
                <input
                  id="acc-fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={PANEL_INPUT_CLASS}
                />
              </PanelField>

              <PanelField
                id="acc-phone"
                label={dict.fields.phone}
                validationDict={dict.validation}
              >
                <input
                  id="acc-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start tabular-nums')}
                />
              </PanelField>

              <PanelField
                id="acc-email"
                label={dict.fields.email}
                optionalLabel={dict.common.optionalTag}
                validationDict={dict.validation}
              >
                <input
                  id="acc-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start')}
                />
              </PanelField>
            </div>
          ) : (
            <dl className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2 desktop:grid-cols-4">
              <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.fullName}
                </dt>
                <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                  {state.fullName || '—'}
                </dd>
              </div>
              <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.workspace.activeRoleLabel}
                </dt>
                <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.roleSelect.roles[activeRole].title}
                </dd>
              </div>
              <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.phone}
                </dt>
                <dd
                  dir="ltr"
                  className="bidi-isolate mt-1.5 text-start text-[14px] font-medium tabular-nums text-[var(--ink-primary)]"
                >
                  {state.phone || '—'}
                </dd>
              </div>
              <div className={cn('bg-[var(--bg-canvas)] p-4 text-start', PANEL_CARD_HOVER_CLASS)}>
                <dt className="text-[11px] text-[var(--ink-muted)]">
                  {dict.fields.email}
                </dt>
                <dd
                  dir="ltr"
                  className="bidi-isolate mt-1.5 truncate text-start text-[14px] font-medium text-[var(--ink-primary)]"
                >
                  {state.email || '—'}
                </dd>
              </div>
            </dl>
          )}
        </section>

        {/* Role Questionnaire Record */}
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-start">
            <h2 className="text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
              {ai.roleDetailsHeading} — {dict.roleSelect.roles[activeRole].title}
            </h2>
          </div>

          {Object.keys(rawRoleData).length === 0 ? (
            <p className="rounded-[4px] border border-[var(--grid-line)] p-5 text-start text-[13px] text-[var(--ink-muted)]">
              {ai.noRoleData}
            </p>
          ) : isEditing ? (
            <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
              {detailRows.map((row) => (
                <PanelField
                  key={row.key}
                  id={`acc-field-${row.key}`}
                  label={row.label}
                  validationDict={dict.validation}
                  className={row.multiline ? 'desktop:col-span-2' : undefined}
                >
                  {row.editableText ? (
                    row.multiline ? (
                      <textarea
                        id={`acc-field-${row.key}`}
                        value={roleDraft[row.key] ?? ''}
                        onChange={(e) =>
                          setRoleDraft((prev) => ({
                            ...prev,
                            [row.key]: e.target.value,
                          }))
                        }
                        className={PANEL_TEXTAREA_CLASS}
                      />
                    ) : (
                      <input
                        id={`acc-field-${row.key}`}
                        type="text"
                        dir={row.dirLtr ? 'ltr' : undefined}
                        value={roleDraft[row.key] ?? ''}
                        onChange={(e) =>
                          setRoleDraft((prev) => ({
                            ...prev,
                            [row.key]: e.target.value,
                          }))
                        }
                        className={cn(
                          PANEL_INPUT_CLASS,
                          row.dirLtr && 'bidi-isolate text-start tabular-nums'
                        )}
                      />
                    )
                  ) : (
                    <div className="flex min-h-[44px] items-center rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] px-3.5 py-2 text-[13px] text-[var(--ink-secondary)]">
                      {row.displayValue}
                    </div>
                  )}
                </PanelField>
              ))}
            </div>
          ) : (
            <dl className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] sm:grid-cols-2">
              {detailRows.map((row) => (
                <div
                  key={row.key}
                  className={cn(
                    'bg-[var(--bg-canvas)] p-4 text-start',
                    PANEL_CARD_HOVER_CLASS,
                    row.multiline && 'sm:col-span-2'
                  )}
                >
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {row.label}
                  </dt>
                  <dd
                    dir={row.dirLtr ? 'ltr' : undefined}
                    className={cn(
                      'mt-1.5 text-[13px] leading-[1.6] font-medium text-[var(--ink-primary)]',
                      row.dirLtr && 'bidi-isolate text-start tabular-nums'
                    )}
                  >
                    {row.displayValue}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {isEditing ? (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[var(--grid-line)] pt-5">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{dict.common.cancel}</span>
              </button>
              <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{dict.common.saveChanges}</span>
              </button>
            </div>
          ) : null}
        </section>
      </form>
    </div>
  );
}
