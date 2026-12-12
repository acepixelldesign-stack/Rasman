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
import {
  CLIENT_BUDGET_IDS,
  CLIENT_COLLABORATION_IDS,
  CLIENT_PROJECT_STAGE_IDS,
  CLIENT_PROJECT_TYPE_IDS,
  CLIENT_PROPERTY_STATE_IDS,
  CLIENT_SERVICE_IDS,
  CLIENT_SITE_STATUS_IDS,
  CLIENT_START_TIME_IDS,
  CONTACT_METHOD_IDS,
  DESIGNER_DEGREE_IDS,
  DESIGNER_EXPERIENCE_IDS,
  DESIGNER_PROFICIENCY_IDS,
  DESIGNER_PROJECT_COUNT_IDS,
  DESIGNER_SPECIALTY_IDS,
  DESIGNER_TITLE_IDS,
  DESIGNER_WORK_STATUS_IDS,
  INVESTOR_ACTIVITY_TYPE_IDS,
  INVESTOR_CAPITAL_RANGE_IDS,
  INVESTOR_CAPITAL_TYPE_IDS,
  INVESTOR_GEO_SCOPE_IDS,
  INVESTOR_GOAL_IDS,
  INVESTOR_HORIZON_IDS,
  INVESTOR_ROLE_IDS,
  INVESTOR_SECTOR_IDS,
  INVESTOR_SERVICE_IDS,
  LANDOWNER_ACCESS_IDS,
  LANDOWNER_COOPERATION_IDS,
  LANDOWNER_CURRENT_STATE_IDS,
  LANDOWNER_GOAL_IDS,
  LANDOWNER_LAND_USE_IDS,
  LANDOWNER_PROPERTY_TYPE_IDS,
  OWNERSHIP_STATUS_IDS,
  SOFTWARE_IDS,
  STUDENT_DEGREE_IDS,
  STUDENT_PROFICIENCY_IDS,
  STUDENT_SKILL_NEED_IDS,
  STUDENT_SPECIALTY_INTEREST_IDS,
  STUDENT_VISIT_INTEREST_IDS,
  VISITOR_INTEREST_IDS,
  VISITOR_INTEREST_MAX,
  VISITOR_MOTIVATION_IDS,
  VISITOR_PROFESSION_IDS,
  type EntityType,
  type PanelRoleId,
  type SoftwareProficiencyDesigner,
  type SoftwareProficiencyStudent,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import { normalizeDigits } from '@/lib/panel/schemas/panel-schemas';
import {
  updatePanelAvatar,
  updatePanelProfileDetails,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PANEL_TEXTAREA_CLASS,
  PanelAccordionGroup,
  PanelField,
  PanelMultiSelect,
  PanelSelect,
  PanelSoftwareProficiencyList,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

interface DetailRow {
  readonly key: string;
  readonly label: string;
  readonly displayValue: string;
  readonly multiline?: boolean;
  readonly dirLtr?: boolean;
}

const ENTITY_TYPES: readonly EntityType[] = ['individual', 'legal'];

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
      .map((item) =>
        optionMap ? optionMap[String(item)] ?? String(item) : String(item)
      )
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
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province) },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city) },
      ...(rawData.entityType === 'legal'
        ? [
            { key: 'companyName', label: f.companyName, displayValue: formatMapValue(rawData.companyName) },
            { key: 'nationalId', label: f.nationalId, displayValue: formatMapValue(rawData.nationalId), dirLtr: true },
            { key: 'representativeName', label: f.representativeName, displayValue: formatMapValue(rawData.representativeName) },
          ]
        : []),
      { key: 'projectTypes', label: f.projectTypes, displayValue: formatMapValue(rawData.projectTypes, o.clientProjectTypes) },
      { key: 'projectCountry', label: f.country, displayValue: formatMapValue(rawData.projectCountry) },
      { key: 'projectProvince', label: f.province, displayValue: formatMapValue(rawData.projectProvince) },
      { key: 'projectCity', label: f.city, displayValue: formatMapValue(rawData.projectCity) },
      { key: 'projectDistrict', label: f.district, displayValue: formatMapValue(rawData.projectDistrict) },
      { key: 'siteStatus', label: f.siteStatus, displayValue: formatMapValue(rawData.siteStatus, o.clientSiteStatuses) },
      { key: 'landAreaSqm', label: f.landAreaSqm, displayValue: formatMapValue(rawData.landAreaSqm), dirLtr: true },
      { key: 'targetFloorAreaSqm', label: f.targetFloorAreaSqm, displayValue: formatMapValue(rawData.targetFloorAreaSqm), dirLtr: true },
      { key: 'targetFloors', label: f.targetFloors, displayValue: formatMapValue(rawData.targetFloors), dirLtr: true },
      { key: 'propertyState', label: f.propertyState, displayValue: formatMapValue(rawData.propertyState, o.clientPropertyStates) },
      { key: 'projectStage', label: f.projectStage, displayValue: formatMapValue(rawData.projectStage, o.clientProjectStages) },
      { key: 'servicesNeeded', label: f.servicesNeeded, displayValue: formatMapValue(rawData.servicesNeeded, o.clientServices) },
      { key: 'startTimeline', label: f.startTimeline, displayValue: formatMapValue(rawData.startTimeline, o.clientStartTimes) },
      { key: 'collaborationMode', label: f.collaborationMode, displayValue: formatMapValue(rawData.collaborationMode, o.clientCollaborations) },
      { key: 'budgetRange', label: f.budgetRange, displayValue: formatMapValue(rawData.budgetRange, o.clientBudgets) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), multiline: true },
    ];
  }

  if (role === 'landowner') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province) },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city) },
      { key: 'district', label: f.district, displayValue: formatMapValue(rawData.district) },
      { key: 'propertyType', label: f.propertyType, displayValue: formatMapValue(rawData.propertyType, o.landownerPropertyTypes) },
      { key: 'currentLandUse', label: f.currentLandUse, displayValue: formatMapValue(rawData.currentLandUse, o.landownerLandUses) },
      { key: 'totalLandAreaSqm', label: f.totalLandAreaSqm, displayValue: formatMapValue(rawData.totalLandAreaSqm), dirLtr: true },
      { key: 'existingBuiltAreaSqm', label: f.existingBuiltAreaSqm, displayValue: formatMapValue(rawData.existingBuiltAreaSqm), dirLtr: true },
      { key: 'existingFloors', label: f.existingFloors, displayValue: formatMapValue(rawData.existingFloors), dirLtr: true },
      { key: 'currentState', label: f.currentState, displayValue: formatMapValue(rawData.currentState, o.landownerCurrentStates) },
      { key: 'accessType', label: f.accessType, displayValue: formatMapValue(rawData.accessType, o.landownerAccess) },
      { key: 'registrationGoals', label: f.registrationGoals, displayValue: formatMapValue(rawData.registrationGoals, o.landownerGoals) },
      { key: 'cooperationTypes', label: f.cooperationTypes, displayValue: formatMapValue(rawData.cooperationTypes, o.landownerCooperations) },
      { key: 'estimatedValue', label: f.estimatedValue, displayValue: formatMapValue(rawData.estimatedValue), dirLtr: true },
      { key: 'ownershipStatus', label: f.ownershipStatus, displayValue: formatMapValue(rawData.ownershipStatus, o.ownershipStatuses) },
      { key: 'preferredContactMethod', label: f.preferredContactMethod, displayValue: formatMapValue(rawData.preferredContactMethod, o.contactMethods) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), multiline: true },
    ];
  }

  if (role === 'investor') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'province', label: f.province, displayValue: formatMapValue(rawData.province) },
      { key: 'city', label: f.city, displayValue: formatMapValue(rawData.city) },
      { key: 'sectors', label: f.investorSectors, displayValue: formatMapValue(rawData.sectors, o.investorSectors) },
      { key: 'preferredGeoScopes', label: f.preferredGeoScopes, displayValue: formatMapValue(rawData.preferredGeoScopes, o.investorGeoScopes) },
      { key: 'activityType', label: f.investorActivityType, displayValue: formatMapValue(rawData.activityType, o.investorActivityTypes) },
      { key: 'desiredRole', label: f.investorDesiredRole, displayValue: formatMapValue(rawData.desiredRole, o.investorRoles) },
      { key: 'capitalRange', label: f.capitalRange, displayValue: formatMapValue(rawData.capitalRange, o.investorCapitalRanges) },
      { key: 'capitalType', label: f.capitalType, displayValue: formatMapValue(rawData.capitalType, o.investorCapitalTypes) },
      { key: 'primaryGoals', label: f.primaryGoals, displayValue: formatMapValue(rawData.primaryGoals, o.investorGoals) },
      { key: 'timeHorizon', label: f.timeHorizon, displayValue: formatMapValue(rawData.timeHorizon, o.investorHorizons) },
      { key: 'servicesFromRasman', label: f.servicesFromRasman, displayValue: formatMapValue(rawData.servicesFromRasman, o.investorServices) },
      { key: 'additionalNotes', label: f.additionalNotes, displayValue: formatMapValue(rawData.additionalNotes), multiline: true },
    ];
  }

  if (role === 'designer') {
    return [
      { key: 'entityType', label: f.entityType, displayValue: formatMapValue(rawData.entityType, o.entityTypes) },
      { key: 'professionalTitle', label: f.professionalTitle, displayValue: formatMapValue(rawData.professionalTitle, o.designerTitles) },
      { key: 'fieldSpecialty', label: f.fieldSpecialty, displayValue: formatMapValue(rawData.fieldSpecialty) },
      { key: 'degree', label: f.degree, displayValue: formatMapValue(rawData.degree, o.designerDegrees) },
      { key: 'experienceYears', label: f.experienceYears, displayValue: formatMapValue(rawData.experienceYears, o.designerExperience) },
      { key: 'workStatus', label: f.workStatus, displayValue: formatMapValue(rawData.workStatus, o.designerWorkStatus) },
      { key: 'softwares', label: f.softwares, displayValue: formatMapValue(rawData.softwares, o.softwares) },
      { key: 'specialties', label: f.designerSpecialties, displayValue: formatMapValue(rawData.specialties, o.designerSpecialties) },
      { key: 'portfolioUrl', label: f.portfolioUrl, displayValue: formatMapValue(rawData.portfolioUrl), dirLtr: true },
      { key: 'websiteUrl', label: f.websiteUrl, displayValue: formatMapValue(rawData.websiteUrl), dirLtr: true },
      { key: 'projectCount', label: f.projectCount, displayValue: formatMapValue(rawData.projectCount, o.designerProjectCounts) },
    ];
  }

  if (role === 'student') {
    return [
      { key: 'university', label: f.university, displayValue: formatMapValue(rawData.university) },
      { key: 'major', label: f.major, displayValue: formatMapValue(rawData.major) },
      { key: 'degree', label: f.degree, displayValue: formatMapValue(rawData.degree, o.studentDegrees) },
      { key: 'academicTerm', label: f.academicTerm, displayValue: formatMapValue(rawData.academicTerm), dirLtr: true },
      { key: 'softwares', label: f.softwares, displayValue: formatMapValue(rawData.softwares, o.softwares) },
      { key: 'skillNeeds', label: f.skillNeeds, displayValue: formatMapValue(rawData.skillNeeds, o.studentSkillNeeds) },
      { key: 'visitInterest', label: f.visitInterest, displayValue: formatMapValue(rawData.visitInterest, o.studentVisitInterests) },
      { key: 'specialtyInterests', label: f.specialtyInterests, displayValue: formatMapValue(rawData.specialtyInterests, o.studentSpecialtyInterests) },
    ];
  }

  return [
    { key: 'profession', label: f.visitorProfession, displayValue: formatMapValue(rawData.profession, o.visitorProfessions) },
    { key: 'studyField', label: f.studyField, displayValue: formatMapValue(rawData.studyField) },
    { key: 'lastDegree', label: f.lastDegree, displayValue: formatMapValue(rawData.lastDegree) },
    { key: 'architectureInterests', label: f.visitorInterests, displayValue: formatMapValue(rawData.architectureInterests, o.visitorInterests) },
    { key: 'motivations', label: f.visitorMotivations, displayValue: formatMapValue(rawData.motivations, o.visitorMotivations) },
  ];
}

function asStr(draft: Record<string, unknown>, key: string): string {
  const val = draft[key];
  return typeof val === 'string' ? val : '';
}

function asArr<T extends string>(draft: Record<string, unknown>, key: string): T[] {
  const val = draft[key];
  return Array.isArray(val) ? (val as T[]) : [];
}

function asRec(
  draft: Record<string, unknown>,
  key: string
): Readonly<Record<string, string>> {
  const val = draft[key];
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, string>)
    : {};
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
  const f = dict.fields;
  const o = dict.options;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const rawRoleData = useMemo(
    () => (state.roleData[activeRole] ?? {}) as Record<string, unknown>,
    [state.roleData, activeRole]
  );

  const detailRows = useMemo(
    () => buildRoleDetailRows(activeRole, rawRoleData, dict),
    [activeRole, rawRoleData, dict]
  );

  const detailRowMeta = useMemo(() => {
    const rowIndices: number[] = [];
    let currentRow = 0;
    let col = 0;
    for (const row of detailRows) {
      if (row.multiline) {
        if (col === 1) {
          currentRow += 1;
          col = 0;
        }
        rowIndices.push(currentRow);
        currentRow += 1;
      } else {
        rowIndices.push(currentRow);
        if (col === 0) {
          col = 1;
        } else {
          currentRow += 1;
          col = 0;
        }
      }
    }
    const maxRow = rowIndices.length > 0 ? rowIndices[rowIndices.length - 1] : 0;
    return { rowIndices, maxRow };
  }, [detailRows]);

  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [fullName, setFullName] = useState(state.fullName);
  const [phone, setPhone] = useState(state.phone);
  const [email, setEmail] = useState(state.email);
  const [roleDraft, setRoleDraft] = useState<Record<string, unknown>>({});

  const setRoleField = (key: string, value: unknown) => {
    setRoleDraft((prev) => ({ ...prev, [key]: value }));
  };

  const setSoftwareListAndProficiency = (nextList: string[]) => {
    setRoleDraft((prev) => {
      const existingProf = asRec(prev, 'softwareProficiency');
      const nextProf: Record<string, string> = {};
      for (const sw of nextList) {
        nextProf[sw] = existingProf[sw] ?? 'intermediate';
      }
      return {
        ...prev,
        softwares: nextList,
        softwareProficiency: nextProf,
      };
    });
  };

  const setSoftwareProficiency = (sw: string, level: string) => {
    setRoleDraft((prev) => ({
      ...prev,
      softwareProficiency: {
        ...asRec(prev, 'softwareProficiency'),
        [sw]: level,
      },
    }));
  };

  const startEditing = () => {
    setSavedNotice(false);
    setFullName(state.fullName);
    setPhone(state.phone);
    setEmail(state.email);

    const seeded: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(rawRoleData)) {
      if (Array.isArray(val)) {
        seeded[key] = [...val];
      } else if (val && typeof val === 'object') {
        seeded[key] = { ...(val as Record<string, unknown>) };
      } else {
        seeded[key] = val;
      }
    }
    setRoleDraft(seeded);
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
    const cleanPhone = normalizeDigits(phone).trim();
    if (cleanPhone) {
      rolePatch.phone = cleanPhone;
    }
    updatePanelProfileDetails({
      fullName,
      phone: cleanPhone,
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

      {/* Identity & Submitted Role Registration Details */}
      <form
        onSubmit={handleSave}
        className="flex flex-col divide-y divide-[var(--grid-line)]"
      >
        {/* Identity Section (Title Above Avatar + Dividers Between Desktop Items) */}
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className={cn(isEditing && 'mx-auto w-full max-w-xl')}>
            {savedNotice ? (
              <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] px-4 py-3 text-start text-[13px] text-[var(--ink-primary)]">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ai.savedToast}</span>
              </div>
            ) : null}

            <h2 className="mb-5 text-start text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
              {ai.identityHeading}
            </h2>

            {/* Unboxed Profile Avatar Row (Hidden while editing details) */}
            {!isEditing ? (
              <div className="mb-6 flex flex-col items-start justify-between gap-4 border-b border-[var(--grid-line)] pb-6 sm:flex-row sm:items-center">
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
                    <h3 className="text-[14px] font-medium text-[var(--ink-primary)]">
                      {ai.avatarHeading}
                    </h3>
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
                  {!state.avatarUrl ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={PANEL_SECONDARY_BTN_CLASS}
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ai.addAvatarCta}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label={ai.changeAvatarCta}
                        title={ai.changeAvatarCta}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] bg-transparent text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                      >
                        <PencilLine className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updatePanelAvatar('');
                          setSavedNotice(true);
                        }}
                        aria-label={ai.removeAvatarCta}
                        title={ai.removeAvatarCta}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] bg-transparent text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : null}

            {isEditing ? (
              <div className="flex flex-col gap-6">
                <PanelField
                  id="acc-fullName"
                  label={f.fullName}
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
                  label={f.phone}
                  validationDict={dict.validation}
                >
                  <input
                    id="acc-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(normalizeDigits(e.target.value))}
                    className={cn(
                      PANEL_INPUT_CLASS,
                      'bidi-isolate text-start tabular-nums'
                    )}
                  />
                </PanelField>

                <PanelField
                  id="acc-email"
                  label={f.email}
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
              <dl className="flex flex-col desktop:grid desktop:grid-cols-4">
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.fullName}
                  </dt>
                  <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                    {state.fullName || '—'}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.workspace.activeRoleLabel}
                  </dt>
                  <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                    {dict.roleSelect.roles[activeRole].title}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.phone}
                  </dt>
                  <dd
                    dir="ltr"
                    className="bidi-isolate mt-1.5 text-start text-[14px] font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {state.phone || '—'}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.email}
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
          </div>
        </section>

        {/* Role Questionnaire Record */}
        <section className="px-4 py-6 desktop:px-8 desktop:py-8">
          <div className={cn(isEditing && 'mx-auto w-full max-w-xl')}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-start">
              <h2 className="text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
                {ai.roleDetailsHeading} — {dict.roleSelect.roles[activeRole].title}
              </h2>
            </div>

            {Object.keys(rawRoleData).length === 0 ? (
              <p className="px-0 py-5 text-start text-[13px] text-[var(--ink-muted)]">
                {ai.noRoleData}
              </p>
            ) : isEditing ? (
              <PanelAccordionGroup>
                <div className="flex flex-col gap-6">
                  {activeRole === 'client' ? (
                    <>
                      <div className="flex flex-col gap-6">
                        <PanelField
                          id="acc-client-entity"
                          label={f.entityType}
                          validationDict={dict.validation}
                        >
                          <PanelSelect
                            id="acc-client-entity"
                            placeholder={dict.common.selectPlaceholder}
                            value={asStr(roleDraft, 'entityType')}
                            onChange={(val) => setRoleField('entityType', val)}
                            options={ENTITY_TYPES.map((id) => ({
                              value: id,
                              label: o.entityTypes[id],
                            }))}
                          />
                        </PanelField>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <PanelField
                            id="acc-client-province"
                            label={f.province}
                            validationDict={dict.validation}
                          >
                            <input
                              id="acc-client-province"
                              type="text"
                              value={asStr(roleDraft, 'province')}
                              onChange={(e) =>
                                setRoleField('province', e.target.value)
                              }
                              className={PANEL_INPUT_CLASS}
                            />
                          </PanelField>

                          <PanelField
                            id="acc-client-city"
                            label={f.city}
                            validationDict={dict.validation}
                          >
                            <input
                              id="acc-client-city"
                              type="text"
                              value={asStr(roleDraft, 'city')}
                              onChange={(e) =>
                                setRoleField('city', e.target.value)
                              }
                              className={PANEL_INPUT_CLASS}
                            />
                          </PanelField>
                        </div>
                      </div>

                    {asStr(roleDraft, 'entityType') === 'legal' ? (
                      <div className="flex flex-col gap-6">
                        <PanelField
                          id="acc-client-company"
                          label={f.companyName}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-client-company"
                            type="text"
                            value={asStr(roleDraft, 'companyName')}
                            onChange={(e) =>
                              setRoleField('companyName', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>

                        <PanelField
                          id="acc-client-natid"
                          label={f.nationalId}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-client-natid"
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            value={asStr(roleDraft, 'nationalId')}
                            onChange={(e) =>
                              setRoleField(
                                'nationalId',
                                normalizeDigits(e.target.value)
                              )
                            }
                            className={cn(
                              PANEL_INPUT_CLASS,
                              'bidi-isolate text-start tabular-nums'
                            )}
                          />
                        </PanelField>

                        <PanelField
                          id="acc-client-rep"
                          label={f.representativeName}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-client-rep"
                            type="text"
                            value={asStr(roleDraft, 'representativeName')}
                            onChange={(e) =>
                              setRoleField('representativeName', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                      </div>
                    ) : null}

                    <PanelMultiSelect
                      accordionId="acc-client-projectTypes"
                      title={f.projectTypes}
                      options={CLIENT_PROJECT_TYPE_IDS.map((id) => ({
                        value: id,
                        label: o.clientProjectTypes[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'projectTypes')}
                      onChange={(next) => setRoleField('projectTypes', next)}
                    />

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-client-pcountry"
                        label={f.country}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-client-pcountry"
                          type="text"
                          value={asStr(roleDraft, 'projectCountry')}
                          onChange={(e) =>
                            setRoleField('projectCountry', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <PanelField
                          id="acc-client-pprovince"
                          label={f.province}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-client-pprovince"
                            type="text"
                            value={asStr(roleDraft, 'projectProvince')}
                            onChange={(e) =>
                              setRoleField('projectProvince', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                        <PanelField
                          id="acc-client-pcity"
                          label={f.city}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-client-pcity"
                            type="text"
                            value={asStr(roleDraft, 'projectCity')}
                            onChange={(e) =>
                              setRoleField('projectCity', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                      </div>
                      <PanelField
                        id="acc-client-pdistrict"
                        label={f.district}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-client-pdistrict"
                          type="text"
                          value={asStr(roleDraft, 'projectDistrict')}
                          onChange={(e) =>
                            setRoleField('projectDistrict', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                    </div>

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-client-sitestatus"
                        label={f.siteStatus}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-sitestatus"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'siteStatus')}
                          onChange={(val) => setRoleField('siteStatus', val)}
                          options={CLIENT_SITE_STATUS_IDS.map((id) => ({
                            value: id,
                            label: o.clientSiteStatuses[id],
                          }))}
                        />
                      </PanelField>

                      <PanelField
                        id="acc-client-propstate"
                        label={f.propertyState}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-propstate"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'propertyState')}
                          onChange={(val) => setRoleField('propertyState', val)}
                          options={CLIENT_PROPERTY_STATE_IDS.map((id) => ({
                            value: id,
                            label: o.clientPropertyStates[id],
                          }))}
                        />
                      </PanelField>

                      <PanelField
                        id="acc-client-stage"
                        label={f.projectStage}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-stage"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'projectStage')}
                          onChange={(val) => setRoleField('projectStage', val)}
                          options={CLIENT_PROJECT_STAGE_IDS.map((id) => ({
                            value: id,
                            label: o.clientProjectStages[id],
                          }))}
                        />
                      </PanelField>

                      <PanelField
                        id="acc-client-landarea"
                        label={f.landAreaSqm}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-client-landarea"
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={asStr(roleDraft, 'landAreaSqm')}
                          onChange={(e) =>
                            setRoleField(
                              'landAreaSqm',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-client-floorarea"
                        label={f.targetFloorAreaSqm}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-client-floorarea"
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={asStr(roleDraft, 'targetFloorAreaSqm')}
                          onChange={(e) =>
                            setRoleField(
                              'targetFloorAreaSqm',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-client-floors"
                        label={f.targetFloors}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-client-floors"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          value={asStr(roleDraft, 'targetFloors')}
                          onChange={(e) =>
                            setRoleField(
                              'targetFloors',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-client-services"
                      title={f.servicesNeeded}
                      options={CLIENT_SERVICE_IDS.map((id) => ({
                        value: id,
                        label: o.clientServices[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'servicesNeeded')}
                      onChange={(next) => setRoleField('servicesNeeded', next)}
                    />

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-client-start"
                        label={f.startTimeline}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-start"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'startTimeline')}
                          onChange={(val) => setRoleField('startTimeline', val)}
                          options={CLIENT_START_TIME_IDS.map((id) => ({
                            value: id,
                            label: o.clientStartTimes[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-client-collab"
                        label={f.collaborationMode}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-collab"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'collaborationMode')}
                          onChange={(val) =>
                            setRoleField('collaborationMode', val)
                          }
                          options={CLIENT_COLLABORATION_IDS.map((id) => ({
                            value: id,
                            label: o.clientCollaborations[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-client-budget"
                        label={f.budgetRange}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-client-budget"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'budgetRange')}
                          onChange={(val) => setRoleField('budgetRange', val)}
                          options={CLIENT_BUDGET_IDS.map((id) => ({
                            value: id,
                            label: o.clientBudgets[id],
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelField
                      id="acc-client-notes"
                      label={f.additionalNotes}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <textarea
                        id="acc-client-notes"
                        value={asStr(roleDraft, 'additionalNotes')}
                        onChange={(e) =>
                          setRoleField('additionalNotes', e.target.value)
                        }
                        className={PANEL_TEXTAREA_CLASS}
                      />
                    </PanelField>
                  </>
                ) : activeRole === 'landowner' ? (
                  <>
                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-lnd-entity"
                        label={f.entityType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-entity"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'entityType')}
                          onChange={(val) => setRoleField('entityType', val)}
                          options={ENTITY_TYPES.map((id) => ({
                            value: id,
                            label: o.entityTypes[id],
                          }))}
                        />
                      </PanelField>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <PanelField
                          id="acc-lnd-province"
                          label={f.province}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-lnd-province"
                            type="text"
                            value={asStr(roleDraft, 'province')}
                            onChange={(e) =>
                              setRoleField('province', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                        <PanelField
                          id="acc-lnd-city"
                          label={f.city}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-lnd-city"
                            type="text"
                            value={asStr(roleDraft, 'city')}
                            onChange={(e) => setRoleField('city', e.target.value)}
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                      </div>
                      <PanelField
                        id="acc-lnd-district"
                        label={f.district}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-lnd-district"
                          type="text"
                          value={asStr(roleDraft, 'district')}
                          onChange={(e) =>
                            setRoleField('district', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                    </div>

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-lnd-proptype"
                        label={f.propertyType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-proptype"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'propertyType')}
                          onChange={(val) => setRoleField('propertyType', val)}
                          options={LANDOWNER_PROPERTY_TYPE_IDS.map((id) => ({
                            value: id,
                            label: o.landownerPropertyTypes[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-use"
                        label={f.currentLandUse}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-use"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'currentLandUse')}
                          onChange={(val) =>
                            setRoleField('currentLandUse', val)
                          }
                          options={LANDOWNER_LAND_USE_IDS.map((id) => ({
                            value: id,
                            label: o.landownerLandUses[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-state"
                        label={f.currentState}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-state"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'currentState')}
                          onChange={(val) => setRoleField('currentState', val)}
                          options={LANDOWNER_CURRENT_STATE_IDS.map((id) => ({
                            value: id,
                            label: o.landownerCurrentStates[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-area"
                        label={f.totalLandAreaSqm}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-lnd-area"
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={asStr(roleDraft, 'totalLandAreaSqm')}
                          onChange={(e) =>
                            setRoleField(
                              'totalLandAreaSqm',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-built"
                        label={f.existingBuiltAreaSqm}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-lnd-built"
                          type="text"
                          inputMode="decimal"
                          dir="ltr"
                          value={asStr(roleDraft, 'existingBuiltAreaSqm')}
                          onChange={(e) =>
                            setRoleField(
                              'existingBuiltAreaSqm',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-floors"
                        label={f.existingFloors}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-lnd-floors"
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          value={asStr(roleDraft, 'existingFloors')}
                          onChange={(e) =>
                            setRoleField(
                              'existingFloors',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-access"
                        label={f.accessType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-access"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'accessType')}
                          onChange={(val) => setRoleField('accessType', val)}
                          options={LANDOWNER_ACCESS_IDS.map((id) => ({
                            value: id,
                            label: o.landownerAccess[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-ownership"
                        label={f.ownershipStatus}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-ownership"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'ownershipStatus')}
                          onChange={(val) =>
                            setRoleField('ownershipStatus', val)
                          }
                          options={OWNERSHIP_STATUS_IDS.map((id) => ({
                            value: id,
                            label: o.ownershipStatuses[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-lnd-contact"
                        label={f.preferredContactMethod}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-lnd-contact"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'preferredContactMethod')}
                          onChange={(val) =>
                            setRoleField('preferredContactMethod', val)
                          }
                          options={CONTACT_METHOD_IDS.map((id) => ({
                            value: id,
                            label: o.contactMethods[id],
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-lnd-goals"
                      title={f.registrationGoals}
                      options={LANDOWNER_GOAL_IDS.map((id) => ({
                        value: id,
                        label: o.landownerGoals[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'registrationGoals')}
                      onChange={(next) =>
                        setRoleField('registrationGoals', next)
                      }
                    />

                    <PanelMultiSelect
                      accordionId="acc-lnd-coop"
                      title={f.cooperationTypes}
                      options={LANDOWNER_COOPERATION_IDS.map((id) => ({
                        value: id,
                        label: o.landownerCooperations[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'cooperationTypes')}
                      onChange={(next) =>
                        setRoleField('cooperationTypes', next)
                      }
                    />

                    <PanelField
                      id="acc-lnd-value"
                      label={f.estimatedValue}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <input
                        id="acc-lnd-value"
                        type="text"
                        dir="ltr"
                        value={asStr(roleDraft, 'estimatedValue')}
                        onChange={(e) =>
                          setRoleField(
                            'estimatedValue',
                            normalizeDigits(e.target.value)
                          )
                        }
                        className={cn(
                          PANEL_INPUT_CLASS,
                          'bidi-isolate text-start tabular-nums'
                        )}
                      />
                    </PanelField>

                    <PanelField
                      id="acc-lnd-notes"
                      label={f.additionalNotes}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <textarea
                        id="acc-lnd-notes"
                        value={asStr(roleDraft, 'additionalNotes')}
                        onChange={(e) =>
                          setRoleField('additionalNotes', e.target.value)
                        }
                        className={PANEL_TEXTAREA_CLASS}
                      />
                    </PanelField>
                  </>
                ) : activeRole === 'investor' ? (
                  <>
                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-inv-entity"
                        label={f.entityType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-entity"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'entityType')}
                          onChange={(val) => setRoleField('entityType', val)}
                          options={ENTITY_TYPES.map((id) => ({
                            value: id,
                            label: o.entityTypes[id],
                          }))}
                        />
                      </PanelField>
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <PanelField
                          id="acc-inv-province"
                          label={f.province}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-inv-province"
                            type="text"
                            value={asStr(roleDraft, 'province')}
                            onChange={(e) =>
                              setRoleField('province', e.target.value)
                            }
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                        <PanelField
                          id="acc-inv-city"
                          label={f.city}
                          validationDict={dict.validation}
                        >
                          <input
                            id="acc-inv-city"
                            type="text"
                            value={asStr(roleDraft, 'city')}
                            onChange={(e) => setRoleField('city', e.target.value)}
                            className={PANEL_INPUT_CLASS}
                          />
                        </PanelField>
                      </div>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-inv-sectors"
                      title={f.investorSectors}
                      options={INVESTOR_SECTOR_IDS.map((id) => ({
                        value: id,
                        label: o.investorSectors[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'sectors')}
                      onChange={(next) => setRoleField('sectors', next)}
                    />

                    <PanelMultiSelect
                      accordionId="acc-inv-geo"
                      title={f.preferredGeoScopes}
                      options={INVESTOR_GEO_SCOPE_IDS.map((id) => ({
                        value: id,
                        label: o.investorGeoScopes[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'preferredGeoScopes')}
                      onChange={(next) =>
                        setRoleField('preferredGeoScopes', next)
                      }
                    />

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-inv-activity"
                        label={f.investorActivityType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-activity"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'activityType')}
                          onChange={(val) => setRoleField('activityType', val)}
                          options={INVESTOR_ACTIVITY_TYPE_IDS.map((id) => ({
                            value: id,
                            label: o.investorActivityTypes[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-inv-role"
                        label={f.investorDesiredRole}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-role"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'desiredRole')}
                          onChange={(val) => setRoleField('desiredRole', val)}
                          options={INVESTOR_ROLE_IDS.map((id) => ({
                            value: id,
                            label: o.investorRoles[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-inv-horizon"
                        label={f.timeHorizon}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-horizon"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'timeHorizon')}
                          onChange={(val) => setRoleField('timeHorizon', val)}
                          options={INVESTOR_HORIZON_IDS.map((id) => ({
                            value: id,
                            label: o.investorHorizons[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-inv-caprange"
                        label={f.capitalRange}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-caprange"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'capitalRange')}
                          onChange={(val) => setRoleField('capitalRange', val)}
                          options={INVESTOR_CAPITAL_RANGE_IDS.map((id) => ({
                            value: id,
                            label: o.investorCapitalRanges[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-inv-captype"
                        label={f.capitalType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-inv-captype"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'capitalType')}
                          onChange={(val) => setRoleField('capitalType', val)}
                          options={INVESTOR_CAPITAL_TYPE_IDS.map((id) => ({
                            value: id,
                            label: o.investorCapitalTypes[id],
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-inv-goals"
                      title={f.primaryGoals}
                      options={INVESTOR_GOAL_IDS.map((id) => ({
                        value: id,
                        label: o.investorGoals[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'primaryGoals')}
                      onChange={(next) => setRoleField('primaryGoals', next)}
                    />

                    <PanelMultiSelect
                      accordionId="acc-inv-services"
                      title={f.servicesFromRasman}
                      options={INVESTOR_SERVICE_IDS.map((id) => ({
                        value: id,
                        label: o.investorServices[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'servicesFromRasman')}
                      onChange={(next) =>
                        setRoleField('servicesFromRasman', next)
                      }
                    />

                    <PanelField
                      id="acc-inv-notes"
                      label={f.additionalNotes}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <textarea
                        id="acc-inv-notes"
                        value={asStr(roleDraft, 'additionalNotes')}
                        onChange={(e) =>
                          setRoleField('additionalNotes', e.target.value)
                        }
                        className={PANEL_TEXTAREA_CLASS}
                      />
                    </PanelField>
                  </>
                ) : activeRole === 'designer' ? (
                  <>
                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-des-entity"
                        label={f.entityType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-entity"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'entityType')}
                          onChange={(val) => setRoleField('entityType', val)}
                          options={ENTITY_TYPES.map((id) => ({
                            value: id,
                            label: o.entityTypes[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-title"
                        label={f.professionalTitle}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-title"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'professionalTitle')}
                          onChange={(val) =>
                            setRoleField('professionalTitle', val)
                          }
                          options={DESIGNER_TITLE_IDS.map((id) => ({
                            value: id,
                            label: o.designerTitles[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-field"
                        label={f.fieldSpecialty}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-des-field"
                          type="text"
                          value={asStr(roleDraft, 'fieldSpecialty')}
                          onChange={(e) =>
                            setRoleField('fieldSpecialty', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-degree"
                        label={f.degree}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-degree"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'degree')}
                          onChange={(val) => setRoleField('degree', val)}
                          options={DESIGNER_DEGREE_IDS.map((id) => ({
                            value: id,
                            label: o.designerDegrees[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-exp"
                        label={f.experienceYears}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-exp"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'experienceYears')}
                          onChange={(val) =>
                            setRoleField('experienceYears', val)
                          }
                          options={DESIGNER_EXPERIENCE_IDS.map((id) => ({
                            value: id,
                            label: o.designerExperience[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-work"
                        label={f.workStatus}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-work"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'workStatus')}
                          onChange={(val) => setRoleField('workStatus', val)}
                          options={DESIGNER_WORK_STATUS_IDS.map((id) => ({
                            value: id,
                            label: o.designerWorkStatus[id],
                          }))}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-des-softwares"
                      title={f.softwares}
                      options={SOFTWARE_IDS.map((id) => ({
                        value: id,
                        label: o.softwares[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'softwares')}
                      onChange={setSoftwareListAndProficiency}
                    />

                    {asArr(roleDraft, 'softwares').length > 0 ? (
                      <PanelField
                        label={f.softwareProficiency}
                        validationDict={dict.validation}
                      >
                        <PanelSoftwareProficiencyList<SoftwareProficiencyDesigner>
                          selectedSoftwares={asArr(roleDraft, 'softwares')}
                          softwareLabels={o.softwares}
                          levels={DESIGNER_PROFICIENCY_IDS}
                          levelLabels={o.designerProficiency}
                          values={asRec(roleDraft, 'softwareProficiency')}
                          onChange={setSoftwareProficiency}
                          errors={{}}
                          validationDict={dict.validation}
                        />
                      </PanelField>
                    ) : null}

                    <PanelMultiSelect
                      accordionId="acc-des-specialties"
                      title={f.designerSpecialties}
                      options={DESIGNER_SPECIALTY_IDS.map((id) => ({
                        value: id,
                        label: o.designerSpecialties[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'specialties')}
                      onChange={(next) => setRoleField('specialties', next)}
                    />

                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-des-portfolio"
                        label={f.portfolioUrl}
                        optionalLabel={dict.common.optionalTag}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-des-portfolio"
                          type="url"
                          dir="ltr"
                          value={asStr(roleDraft, 'portfolioUrl')}
                          onChange={(e) =>
                            setRoleField('portfolioUrl', e.target.value)
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-website"
                        label={f.websiteUrl}
                        optionalLabel={dict.common.optionalTag}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-des-website"
                          type="url"
                          dir="ltr"
                          value={asStr(roleDraft, 'websiteUrl')}
                          onChange={(e) =>
                            setRoleField('websiteUrl', e.target.value)
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start'
                          )}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-des-count"
                        label={f.projectCount}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-des-count"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'projectCount')}
                          onChange={(val) => setRoleField('projectCount', val)}
                          options={DESIGNER_PROJECT_COUNT_IDS.map((id) => ({
                            value: id,
                            label: o.designerProjectCounts[id],
                          }))}
                        />
                      </PanelField>
                    </div>
                  </>
                ) : activeRole === 'student' ? (
                  <>
                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-stu-uni"
                        label={f.university}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-stu-uni"
                          type="text"
                          value={asStr(roleDraft, 'university')}
                          onChange={(e) =>
                            setRoleField('university', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-stu-major"
                        label={f.major}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-stu-major"
                          type="text"
                          value={asStr(roleDraft, 'major')}
                          onChange={(e) =>
                            setRoleField('major', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-stu-degree"
                        label={f.degree}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-stu-degree"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'degree')}
                          onChange={(val) => setRoleField('degree', val)}
                          options={STUDENT_DEGREE_IDS.map((id) => ({
                            value: id,
                            label: o.studentDegrees[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-stu-term"
                        label={f.academicTerm}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-stu-term"
                          type="text"
                          dir="ltr"
                          value={asStr(roleDraft, 'academicTerm')}
                          onChange={(e) =>
                            setRoleField(
                              'academicTerm',
                              normalizeDigits(e.target.value)
                            )
                          }
                          className={cn(
                            PANEL_INPUT_CLASS,
                            'bidi-isolate text-start tabular-nums'
                          )}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-stu-softwares"
                      title={f.softwares}
                      options={SOFTWARE_IDS.map((id) => ({
                        value: id,
                        label: o.softwares[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'softwares')}
                      onChange={setSoftwareListAndProficiency}
                    />

                    {asArr(roleDraft, 'softwares').length > 0 ? (
                      <PanelField
                        label={f.softwareProficiency}
                        validationDict={dict.validation}
                      >
                        <PanelSoftwareProficiencyList<SoftwareProficiencyStudent>
                          selectedSoftwares={asArr(roleDraft, 'softwares')}
                          softwareLabels={o.softwares}
                          levels={STUDENT_PROFICIENCY_IDS}
                          levelLabels={o.studentProficiency}
                          values={asRec(roleDraft, 'softwareProficiency')}
                          onChange={setSoftwareProficiency}
                          errors={{}}
                          validationDict={dict.validation}
                        />
                      </PanelField>
                    ) : null}

                    <PanelMultiSelect
                      accordionId="acc-stu-skills"
                      title={f.skillNeeds}
                      options={STUDENT_SKILL_NEED_IDS.map((id) => ({
                        value: id,
                        label: o.studentSkillNeeds[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'skillNeeds')}
                      onChange={(next) => setRoleField('skillNeeds', next)}
                    />

                    <PanelField
                      id="acc-stu-visit"
                      label={f.visitInterest}
                      validationDict={dict.validation}
                    >
                      <PanelSelect
                        id="acc-stu-visit"
                        placeholder={dict.common.selectPlaceholder}
                        value={asStr(roleDraft, 'visitInterest')}
                        onChange={(val) => setRoleField('visitInterest', val)}
                        options={STUDENT_VISIT_INTEREST_IDS.map((id) => ({
                          value: id,
                          label: o.studentVisitInterests[id],
                        }))}
                      />
                    </PanelField>

                    <PanelMultiSelect
                      accordionId="acc-stu-specialty"
                      title={f.specialtyInterests}
                      options={STUDENT_SPECIALTY_INTEREST_IDS.map((id) => ({
                        value: id,
                        label: o.studentSpecialtyInterests[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'specialtyInterests')}
                      onChange={(next) =>
                        setRoleField('specialtyInterests', next)
                      }
                    />
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-6">
                      <PanelField
                        id="acc-vis-prof"
                        label={f.visitorProfession}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-vis-prof"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(roleDraft, 'profession')}
                          onChange={(val) => setRoleField('profession', val)}
                          options={VISITOR_PROFESSION_IDS.map((id) => ({
                            value: id,
                            label: o.visitorProfessions[id],
                          }))}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-vis-field"
                        label={f.studyField}
                        optionalLabel={dict.common.optionalTag}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-vis-field"
                          type="text"
                          value={asStr(roleDraft, 'studyField')}
                          onChange={(e) =>
                            setRoleField('studyField', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                      <PanelField
                        id="acc-vis-deg"
                        label={f.lastDegree}
                        optionalLabel={dict.common.optionalTag}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-vis-deg"
                          type="text"
                          value={asStr(roleDraft, 'lastDegree')}
                          onChange={(e) =>
                            setRoleField('lastDegree', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                    </div>

                    <PanelMultiSelect
                      accordionId="acc-vis-interests"
                      title={f.visitorInterests}
                      options={VISITOR_INTEREST_IDS.map((id) => ({
                        value: id,
                        label: o.visitorInterests[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'architectureInterests')}
                      onChange={(next) =>
                        setRoleField('architectureInterests', next)
                      }
                      maxSelections={VISITOR_INTEREST_MAX}
                      selectedCountLabel={dict.common.selectedCount}
                      maxLimitPrefix={dict.common.maxLimitPrefix}
                    />

                    <PanelMultiSelect
                      accordionId="acc-vis-motivations"
                      title={f.visitorMotivations}
                      options={VISITOR_MOTIVATION_IDS.map((id) => ({
                        value: id,
                        label: o.visitorMotivations[id],
                      }))}
                      selectedValues={asArr(roleDraft, 'motivations')}
                      onChange={(next) => setRoleField('motivations', next)}
                    />
                  </>
                )}
              </div>
            </PanelAccordionGroup>
          ) : (
            <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {detailRows.map((row, idx) => {
                const isLastMobile = idx === detailRows.length - 1;
                const isLastSmRow =
                  detailRowMeta.rowIndices[idx] === detailRowMeta.maxRow;
                return (
                  <div
                    key={row.key}
                    className={cn(
                      'px-0 py-4 text-start',
                      isLastMobile
                        ? 'border-b-0'
                        : 'border-b border-[var(--grid-line)]',
                      isLastSmRow
                        ? 'sm:border-b-0'
                        : 'sm:border-b sm:border-[var(--grid-line)]',
                      row.multiline && 'sm:col-span-2'
                    )}
                  >
                    <dt className="text-[11px] text-[var(--ink-muted)]">
                      {row.label}
                    </dt>
                    <dd
                      dir={row.dirLtr ? 'ltr' : undefined}
                      className={cn(
                        'mt-1.5 text-[13px] font-medium leading-[1.6] text-[var(--ink-primary)]',
                        row.dirLtr && 'bidi-isolate text-start tabular-nums'
                      )}
                    >
                      {row.displayValue}
                    </dd>
                  </div>
                );
              })}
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
          </div>
        </section>
      </form>
    </div>
  );
}
