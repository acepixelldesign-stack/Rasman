'use client';

import { useState, type FormEvent, type MouseEvent } from 'react';
import {
  Building2,
  Check,
  FileUp,
  MapPin,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import {
  DEED_TYPE_IDS,
  LANDOWNER_ACCESS_IDS,
  LANDOWNER_CURRENT_STATE_IDS,
  LANDOWNER_LAND_USE_IDS,
  LANDOWNER_PROPERTY_TYPE_IDS,
  OWNERSHIP_STATUS_IDS,
  PERMIT_STATUS_IDS,
  UTILITY_IDS,
  YES_NO_IDS,
  type DeedTypeId,
  type LandownerAccessId,
  type LandownerCurrentStateId,
  type LandownerLandUseId,
  type LandownerPropertyTypeId,
  type OwnershipStatusId,
  type PermitStatusId,
  type UtilityId,
  type YesNoId,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  MOCK_LANDOWNER_PROPOSALS,
  pickText,
} from '@/lib/panel/mocks/panel-mocks';
import {
  extractZodFieldErrors,
  landownerLegalDossierSchema,
  type LandownerLegalDossierData,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  addLandownerProperty,
  respondToLandownerProposal,
  saveLandownerLegalDossier,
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
  PanelGuidanceBox,
  PanelMultiSelect,
  PanelRadioGroup,
  PanelSelect,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type LandownerSectionId =
  | 'overview'
  | 'properties'
  | 'legalDossier'
  | 'proposals';

interface NewPropertyDraft {
  propertyType: LandownerPropertyTypeId | '';
  currentLandUse: LandownerLandUseId | '';
  totalLandAreaSqm: string;
  existingBuiltAreaSqm: string;
  existingFloors: string;
  currentState: LandownerCurrentStateId | '';
  province: string;
  city: string;
  district: string;
  accessType: LandownerAccessId | '';
  ownershipStatus: OwnershipStatusId | '';
  estimatedValue: string;
  notes: string;
}

const INITIAL_NEW_PROPERTY: NewPropertyDraft = {
  propertyType: '',
  currentLandUse: '',
  totalLandAreaSqm: '',
  existingBuiltAreaSqm: '',
  existingFloors: '',
  currentState: '',
  province: '',
  city: '',
  district: '',
  accessType: '',
  ownershipStatus: '',
  estimatedValue: '',
  notes: '',
};

export function LandownerDashboard({
  locale,
  dict,
  state,
  activeSection,
}: {
  readonly locale: Locale;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
  readonly activeSection: LandownerSectionId;
}) {
  const ld = dict.workspace.landowner;

  /* Complete structured Register Another Property form */
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProp, setNewProp] = useState<NewPropertyDraft>(INITIAL_NEW_PROPERTY);
  const [addPropErrors, setAddPropErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});

  /* Stage-2 Legal & Location Dossier form */
  const [dossier, setDossier] = useState<LandownerLegalDossierData>(
    state.landownerLegalDossier
  );
  const [dossierErrors, setDossierErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [savedBanner, setSavedBanner] = useState<boolean>(
    state.legalDossierSubmitted
  );

  const hasBuilding =
    newProp.propertyType !== '' &&
    newProp.propertyType !== 'vacantLand' &&
    newProp.propertyType !== 'agriculturalProperty' &&
    newProp.currentState !== 'barrenLand';

  const handleAddProperty = (event: FormEvent) => {
    event.preventDefault();
    const errs: Record<string, ValidationErrorKey> = {};

    if (!newProp.propertyType) errs.propertyType = 'required';
    if (!newProp.currentLandUse) errs.currentLandUse = 'required';
    const normalizedArea = newProp.totalLandAreaSqm.replace(/[,\s]/g, '');
    if (!normalizedArea) {
      errs.totalLandAreaSqm = 'required';
    } else if (!Number.isFinite(Number(normalizedArea)) || Number(normalizedArea) <= 0) {
      errs.totalLandAreaSqm = 'invalidNumber';
    }
    if (hasBuilding && !newProp.existingBuiltAreaSqm.trim()) {
      errs.existingBuiltAreaSqm = 'required';
    }
    if (!newProp.currentState) errs.currentState = 'required';
    if (!newProp.province.trim()) errs.province = 'required';
    if (!newProp.city.trim()) errs.city = 'required';
    if (!newProp.district.trim()) errs.district = 'required';
    if (!newProp.accessType) errs.accessType = 'required';
    if (!newProp.ownershipStatus) errs.ownershipStatus = 'required';

    if (Object.keys(errs).length > 0) {
      setAddPropErrors(errs);
      return;
    }

    setAddPropErrors({});
    const typeLabel =
      dict.options.landownerPropertyTypes[
        newProp.propertyType as LandownerPropertyTypeId
      ];
    const title = `${typeLabel} — ${newProp.district.trim()}`;
    const location = [
      newProp.province.trim(),
      newProp.city.trim(),
      newProp.district.trim(),
    ]
      .filter(Boolean)
      .join('، ');

    addLandownerProperty({
      title,
      location,
      areaSqm: normalizedArea,
      propertyType: newProp.propertyType,
      currentLandUse: newProp.currentLandUse,
      currentState: newProp.currentState,
      accessType: newProp.accessType,
      ownershipStatus: newProp.ownershipStatus,
      estimatedValue: newProp.estimatedValue.trim(),
      existingBuiltAreaSqm: newProp.existingBuiltAreaSqm.trim(),
      existingFloors: newProp.existingFloors.trim(),
      notes: newProp.notes.trim(),
    });

    setNewProp(INITIAL_NEW_PROPERTY);
    setShowAddForm(false);
  };

  /* Interactive architectural coordinate grid click */
  const handleMapClick = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const xRatio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );
    const yRatio = Math.max(
      0,
      Math.min(1, (event.clientY - rect.top) / rect.height)
    );
    const nextLat = Number((35.84 - yRatio * 0.14).toFixed(4));
    const nextLng = Number((51.31 + xRatio * 0.22).toFixed(4));
    setDossier((prev) => ({
      ...prev,
      latitude: nextLat,
      longitude: nextLng,
    }));
  };

  const pinLeftPct = Math.max(
    6,
    Math.min(94, ((dossier.longitude - 51.31) / 0.22) * 100)
  );
  const pinTopPct = Math.max(
    8,
    Math.min(92, ((35.84 - dossier.latitude) / 0.14) * 100)
  );

  const handleSaveLegalDossier = (event: FormEvent) => {
    event.preventDefault();
    setSavedBanner(false);
    const parsed = landownerLegalDossierSchema.safeParse(dossier);
    if (!parsed.success) {
      setDossierErrors(extractZodFieldErrors(parsed.error));
      return;
    }
    setDossierErrors({});
    saveLandownerLegalDossier(parsed.data);
    setSavedBanner(true);
  };

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) REGISTERED PROPERTIES & COMPLETE PROPERTY REGISTRATION FORM */}
      {showAll || activeSection === 'properties' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-landowner-properties"
            title={ld.propertiesTitle}
            action={
              <button
                type="button"
                onClick={() => {
                  setShowAddForm((v) => !v);
                  setAddPropErrors({});
                }}
                className={PANEL_SECONDARY_BTN_CLASS}
              >
                {showAddForm ? (
                  <>
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{dict.common.cancel}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{ld.addPropertyCta}</span>
                  </>
                )}
              </button>
            }
            mobileAction={
              <button
                type="button"
                onClick={() => {
                  setShowAddForm((v) => !v);
                  setAddPropErrors({});
                }}
                aria-label={showAddForm ? dict.common.cancel : ld.addPropertyCta}
                className={cn(
                  PANEL_MOBILE_STICKY_ACTION_CLASS,
                  !showAddForm && 'text-[var(--brand-primary)]'
                )}
              >
                {showAddForm ? (
                  <X className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>
            }
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {ld.propertiesSubtitle}
            </p>

          {showAddForm ? (
            <form
              onSubmit={handleAddProperty}
              noValidate
              className="mb-6 flex flex-col gap-5 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] p-5"
            >
              <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
                <PanelField
                  id="add-prop-type"
                  label={dict.fields.propertyType}
                  required
                  errorKey={addPropErrors.propertyType}
                  validationDict={dict.validation}
                >
                  <PanelSelect
                    id="add-prop-type"
                    placeholder={dict.common.selectPlaceholder}
                    value={newProp.propertyType}
                    onChange={(val) =>
                      setNewProp((prev) => ({
                        ...prev,
                        propertyType: val as LandownerPropertyTypeId,
                      }))
                    }
                    options={LANDOWNER_PROPERTY_TYPE_IDS.map((id) => ({
                      value: id,
                      label: dict.options.landownerPropertyTypes[id],
                    }))}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-use"
                  label={dict.fields.currentLandUse}
                  required
                  errorKey={addPropErrors.currentLandUse}
                  validationDict={dict.validation}
                >
                  <PanelSelect
                    id="add-prop-use"
                    placeholder={dict.common.selectPlaceholder}
                    value={newProp.currentLandUse}
                    onChange={(val) =>
                      setNewProp((prev) => ({
                        ...prev,
                        currentLandUse: val as LandownerLandUseId,
                      }))
                    }
                    options={LANDOWNER_LAND_USE_IDS.map((id) => ({
                      value: id,
                      label: dict.options.landownerLandUses[id],
                    }))}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-state"
                  label={dict.fields.currentState}
                  required
                  errorKey={addPropErrors.currentState}
                  validationDict={dict.validation}
                >
                  <PanelSelect
                    id="add-prop-state"
                    placeholder={dict.common.selectPlaceholder}
                    value={newProp.currentState}
                    onChange={(val) =>
                      setNewProp((prev) => ({
                        ...prev,
                        currentState: val as LandownerCurrentStateId,
                      }))
                    }
                    options={LANDOWNER_CURRENT_STATE_IDS.map((id) => ({
                      value: id,
                      label: dict.options.landownerCurrentStates[id],
                    }))}
                  />
                </PanelField>
              </div>

              <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
                <PanelField
                  id="add-prop-area"
                  label={dict.fields.totalLandAreaSqm}
                  required
                  errorKey={addPropErrors.totalLandAreaSqm}
                  validationDict={dict.validation}
                >
                  <input
                    id="add-prop-area"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    value={newProp.totalLandAreaSqm}
                    onChange={(e) =>
                      setNewProp((prev) => ({
                        ...prev,
                        totalLandAreaSqm: e.target.value,
                      }))
                    }
                    className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start tabular-nums')}
                  />
                </PanelField>

                {hasBuilding ? (
                  <>
                    <PanelField
                      id="add-prop-built"
                      label={dict.fields.existingBuiltAreaSqm}
                      required
                      errorKey={addPropErrors.existingBuiltAreaSqm}
                      validationDict={dict.validation}
                    >
                      <input
                        id="add-prop-built"
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={newProp.existingBuiltAreaSqm}
                        onChange={(e) =>
                          setNewProp((prev) => ({
                            ...prev,
                            existingBuiltAreaSqm: e.target.value,
                          }))
                        }
                        className={cn(
                          PANEL_INPUT_CLASS,
                          'bidi-isolate text-start tabular-nums'
                        )}
                      />
                    </PanelField>

                    <PanelField
                      id="add-prop-floors"
                      label={dict.fields.existingFloors}
                      optionalLabel={dict.common.optionalTag}
                      validationDict={dict.validation}
                    >
                      <input
                        id="add-prop-floors"
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        value={newProp.existingFloors}
                        onChange={(e) =>
                          setNewProp((prev) => ({
                            ...prev,
                            existingFloors: e.target.value,
                          }))
                        }
                        className={cn(
                          PANEL_INPUT_CLASS,
                          'bidi-isolate text-start tabular-nums'
                        )}
                      />
                    </PanelField>
                  </>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
                <PanelField
                  id="add-prop-province"
                  label={dict.fields.province}
                  required
                  errorKey={addPropErrors.province}
                  validationDict={dict.validation}
                >
                  <input
                    id="add-prop-province"
                    type="text"
                    value={newProp.province}
                    onChange={(e) =>
                      setNewProp((prev) => ({ ...prev, province: e.target.value }))
                    }
                    className={PANEL_INPUT_CLASS}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-city"
                  label={dict.fields.city}
                  required
                  errorKey={addPropErrors.city}
                  validationDict={dict.validation}
                >
                  <input
                    id="add-prop-city"
                    type="text"
                    value={newProp.city}
                    onChange={(e) =>
                      setNewProp((prev) => ({ ...prev, city: e.target.value }))
                    }
                    className={PANEL_INPUT_CLASS}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-district"
                  label={dict.fields.district}
                  required
                  errorKey={addPropErrors.district}
                  validationDict={dict.validation}
                >
                  <input
                    id="add-prop-district"
                    type="text"
                    value={newProp.district}
                    onChange={(e) =>
                      setNewProp((prev) => ({ ...prev, district: e.target.value }))
                    }
                    className={PANEL_INPUT_CLASS}
                  />
                </PanelField>
              </div>

              <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
                <PanelField
                  id="add-prop-access"
                  label={dict.fields.accessType}
                  required
                  errorKey={addPropErrors.accessType}
                  validationDict={dict.validation}
                >
                  <PanelSelect
                    id="add-prop-access"
                    placeholder={dict.common.selectPlaceholder}
                    value={newProp.accessType}
                    onChange={(val) =>
                      setNewProp((prev) => ({
                        ...prev,
                        accessType: val as LandownerAccessId,
                      }))
                    }
                    options={LANDOWNER_ACCESS_IDS.map((id) => ({
                      value: id,
                      label: dict.options.landownerAccess[id],
                    }))}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-ownership"
                  label={dict.fields.ownershipStatus}
                  required
                  errorKey={addPropErrors.ownershipStatus}
                  validationDict={dict.validation}
                >
                  <PanelSelect
                    id="add-prop-ownership"
                    placeholder={dict.common.selectPlaceholder}
                    value={newProp.ownershipStatus}
                    onChange={(val) =>
                      setNewProp((prev) => ({
                        ...prev,
                        ownershipStatus: val as OwnershipStatusId,
                      }))
                    }
                    options={OWNERSHIP_STATUS_IDS.map((id) => ({
                      value: id,
                      label: dict.options.ownershipStatuses[id],
                    }))}
                  />
                </PanelField>

                <PanelField
                  id="add-prop-value"
                  label={dict.fields.estimatedValue}
                  optionalLabel={dict.common.optionalTag}
                  validationDict={dict.validation}
                >
                  <input
                    id="add-prop-value"
                    type="text"
                    value={newProp.estimatedValue}
                    onChange={(e) =>
                      setNewProp((prev) => ({
                        ...prev,
                        estimatedValue: e.target.value,
                      }))
                    }
                    className={cn(PANEL_INPUT_CLASS, 'tabular-nums')}
                  />
                </PanelField>
              </div>

              <PanelField
                id="add-prop-notes"
                label={dict.fields.additionalNotes}
                optionalLabel={dict.common.optionalTag}
                validationDict={dict.validation}
              >
                <textarea
                  id="add-prop-notes"
                  value={newProp.notes}
                  onChange={(e) =>
                    setNewProp((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  placeholder={dict.fields.additionalNotesPlaceholder}
                  className={cn(PANEL_TEXTAREA_CLASS, 'min-h-[80px]')}
                />
              </PanelField>

              <div className="flex items-center justify-end gap-3 border-t border-[var(--grid-line)] pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className={PANEL_SECONDARY_BTN_CLASS}
                >
                  {dict.common.cancel}
                </button>
                <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.common.saveChanges}</span>
                </button>
              </div>
            </form>
          ) : null}

          <div className="grid grid-cols-1 gap-px border border-[var(--grid-line)] bg-[var(--grid-line)] desktop:grid-cols-2">
            {state.landownerProperties.map((prop) => (
              <article
                key={prop.id}
                className={cn(
                  'flex flex-col justify-between gap-5 bg-[var(--bg-canvas)] p-5 text-start',
                  PANEL_CARD_HOVER_CLASS
                )}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                    <span dir="ltr" className="bidi-isolate font-medium tabular-nums">
                      {prop.code}
                    </span>
                    <span dir="ltr" className="bidi-isolate tabular-nums">
                      {prop.areaSqm} {dict.common.sqmUnit}
                    </span>
                  </div>
                  <h3 className="flex items-center gap-2 text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                    <Building2
                      className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <span>{pickText(prop.title, locale)}</span>
                  </h3>
                  <p className="text-[13px] text-[var(--ink-secondary)]">
                    {pickText(prop.location, locale)}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[var(--grid-line)] pt-3 text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[var(--ink-muted)]">{ld.appraisalTitle}</span>
                    <span className="font-medium text-[var(--ink-primary)]">
                      {pickText(prop.appraisalStatus, locale)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[var(--ink-muted)]">{ld.siteVisitTitle}</span>
                    <span
                      dir="ltr"
                      className="bidi-isolate tabular-nums text-[var(--ink-secondary)]"
                    >
                      {prop.visitSchedule}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          </section>
        </div>
      ) : null}

      {/* 2) STAGE-2 LEGAL, LOCATION & DOCUMENTS DOSSIER */}
      {showAll || activeSection === 'legalDossier' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-landowner-legal"
            title={ld.legalDossierTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {ld.legalDossierSubtitle}
            </p>

          <form
            onSubmit={handleSaveLegalDossier}
            noValidate
            className="flex flex-col gap-6"
          >
            {/* Interactive Architectural Coordinate Grid Map Picker */}
            <div className="space-y-2.5 text-start">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                  {ld.mapPickerTitle}
                </span>
                <span
                  dir="ltr"
                  className="bidi-isolate text-[12px] tabular-nums text-[var(--ink-secondary)]"
                >
                  LAT {dossier.latitude.toFixed(4)} · LNG {dossier.longitude.toFixed(4)}
                </span>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={handleMapClick}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDossier((prev) => ({
                      ...prev,
                      latitude: 35.8044,
                      longitude: 51.4162,
                    }));
                  }
                }}
                aria-label={ld.mapPickerTitle}
                className="relative h-[220px] w-full cursor-crosshair overflow-hidden rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-rail)]"
              >
                <svg
                  viewBox="0 0 600 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="h-full w-full text-[var(--grid-line-strong)]"
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <line
                      key={`v-${i}`}
                      x1={(i + 1) * 50}
                      y1="0"
                      x2={(i + 1) * 50}
                      y2="220"
                      stroke="currentColor"
                      strokeWidth="0.6"
                      opacity="0.55"
                    />
                  ))}
                  {Array.from({ length: 4 }).map((_, i) => (
                    <line
                      key={`h-${i}`}
                      x1="0"
                      y1={(i + 1) * 44}
                      x2="600"
                      y2={(i + 1) * 44}
                      stroke="currentColor"
                      strokeWidth="0.6"
                      opacity="0.55"
                    />
                  ))}
                  <polyline
                    points="0,145 180,128 360,115 600,90"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.7"
                  />
                  <polyline
                    points="210,0 245,110 290,220"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.7"
                  />
                </svg>

                {/* Parcel Pin */}
                <div
                  style={{ left: `${pinLeftPct}%`, top: `${pinTopPct}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
                >
                  <div className="flex flex-col items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--ink-primary)] bg-[var(--btn-start-bg)] text-[var(--btn-start-ink)]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="pointer-events-none absolute bottom-3 start-3 rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-header-glass)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] backdrop-blur-md">
                  {ld.mapPickerHint}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
              <PanelField
                id="lnd-address"
                label={ld.exactAddressLabel}
                required
                errorKey={dossierErrors.exactAddress}
                validationDict={dict.validation}
                className="desktop:col-span-2"
              >
                <textarea
                  id="lnd-address"
                  value={dossier.exactAddress}
                  onChange={(e) =>
                    setDossier((prev) => ({
                      ...prev,
                      exactAddress: e.target.value,
                    }))
                  }
                  className={cn(PANEL_TEXTAREA_CLASS, 'min-h-[76px]')}
                />
              </PanelField>

              <PanelField
                id="lnd-postal"
                label={ld.postalCodeLabel}
                required
                errorKey={dossierErrors.postalCode}
                validationDict={dict.validation}
              >
                <input
                  id="lnd-postal"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={10}
                  value={dossier.postalCode}
                  onChange={(e) =>
                    setDossier((prev) => ({
                      ...prev,
                      postalCode: e.target.value.replace(/\D/g, '').slice(0, 10),
                    }))
                  }
                  placeholder="1988612345"
                  className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start tabular-nums')}
                />
              </PanelField>
            </div>

            <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
              <PanelField
                id="lnd-deed-type"
                label={ld.deedTypeLabel}
                required
                errorKey={dossierErrors.deedType}
                validationDict={dict.validation}
              >
                <PanelSelect
                  id="lnd-deed-type"
                  placeholder={dict.common.selectPlaceholder}
                  value={dossier.deedType}
                  onChange={(val: DeedTypeId) =>
                    setDossier((prev) => ({ ...prev, deedType: val }))
                  }
                  options={DEED_TYPE_IDS.map((id) => ({
                    value: id,
                    label: dict.options.deedTypes[id],
                  }))}
                />
              </PanelField>

              <PanelField
                id="lnd-permit-status"
                label={ld.permitStatusLabel}
                required
                errorKey={dossierErrors.permitStatus}
                validationDict={dict.validation}
              >
                <PanelSelect
                  id="lnd-permit-status"
                  placeholder={dict.common.selectPlaceholder}
                  value={dossier.permitStatus}
                  onChange={(val: PermitStatusId) =>
                    setDossier((prev) => ({ ...prev, permitStatus: val }))
                  }
                  options={PERMIT_STATUS_IDS.map((id) => ({
                    value: id,
                    label: dict.options.permitStatuses[id],
                  }))}
                />
              </PanelField>
            </div>

            <div className="grid grid-cols-1 gap-6 desktop:grid-cols-2">
              <PanelField
                label={ld.mortgageLabel}
                required
                errorKey={dossierErrors.hasMortgageOrLien}
                validationDict={dict.validation}
              >
                <PanelRadioGroup
                  value={dossier.hasMortgageOrLien}
                  onChange={(val: YesNoId) =>
                    setDossier((prev) => ({ ...prev, hasMortgageOrLien: val }))
                  }
                  options={YES_NO_IDS.map((id) => ({
                    value: id,
                    label: dict.options.yesNo[id],
                  }))}
                />
              </PanelField>

              <PanelField
                label={ld.disputeLabel}
                required
                errorKey={dossierErrors.hasLegalDispute}
                validationDict={dict.validation}
              >
                <PanelRadioGroup
                  value={dossier.hasLegalDispute}
                  onChange={(val: YesNoId) =>
                    setDossier((prev) => ({ ...prev, hasLegalDispute: val }))
                  }
                  options={YES_NO_IDS.map((id) => ({
                    value: id,
                    label: dict.options.yesNo[id],
                  }))}
                />
              </PanelField>
            </div>

            <PanelField
              label={ld.utilitiesLabel}
              required
              errorKey={dossierErrors.utilities}
              validationDict={dict.validation}
            >
              <PanelMultiSelect
                selectedValues={dossier.utilities}
                onChange={(next: UtilityId[]) =>
                  setDossier((prev) => ({ ...prev, utilities: next }))
                }
                options={UTILITY_IDS.map((id) => ({
                  value: id,
                  label: dict.options.utilities[id],
                }))}
              />
            </PanelField>

            {/* File Attachments */}
            <div className="space-y-3 text-start">
              <h3 className="text-[14px] font-medium text-[var(--ink-primary)]">
                {ld.documentsHeading}
              </h3>
              <div className="grid grid-cols-1 gap-3 desktop:grid-cols-3">
                {(
                  [
                    { field: 'deedFileName' as const, label: ld.deedDocLabel },
                    {
                      field: 'cadastralMapFileName' as const,
                      label: ld.cadastralDocLabel,
                    },
                    {
                      field: 'architecturalPlanFileName' as const,
                      label: ld.archPlanDocLabel,
                    },
                  ] as const
                ).map((doc) => {
                  const attached = dossier[doc.field];
                  return (
                    <label
                      key={doc.field}
                      className={cn(
                        'flex cursor-pointer flex-col justify-between gap-3 rounded-[4px] border border-[var(--grid-line)] p-4 hover:border-[var(--ink-primary)]',
                        PANEL_CARD_HOVER_CLASS
                      )}
                    >
                      <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                        {doc.label}
                      </span>
                      <span className="inline-flex items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
                        <FileUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {attached
                            ? `${ld.fileAttachedLabel}: ${attached}`
                            : ld.uploadFileCta}
                        </span>
                      </span>
                      <input
                        type="file"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setDossier((prev) => ({
                              ...prev,
                              [doc.field]: file.name,
                            }));
                          }
                        }}
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {savedBanner ? (
              <PanelGuidanceBox message={ld.legalSavedNotice} />
            ) : null}

            <div className="flex justify-end">
              <button type="submit" className={PANEL_PRIMARY_BTN_CLASS}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{ld.saveLegalCta}</span>
              </button>
            </div>
          </form>
          </section>
        </div>
      ) : null}

      {/* 3) INCOMING INVESTMENT & JOINT-VENTURE PROPOSALS */}
      {showAll || activeSection === 'proposals' ? (
        <div>
          <PanelTabHeader
            stickyId="panel-landowner-proposals"
            title={ld.proposalsTitle}
          />
          <section className="px-4 py-6 desktop:px-8 desktop:py-8">
            <p className="mb-5 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
              {ld.proposalsSubtitle}
            </p>

          <div className="divide-y divide-[var(--grid-line)] rounded-[4px] border border-[var(--grid-line)]">
            {MOCK_LANDOWNER_PROPOSALS.map((proposal) => {
              const status = state.proposalStatuses[proposal.id];
              return (
                <div
                  key={proposal.id}
                  className={cn(
                    'flex flex-col justify-between gap-4 p-5 text-start desktop:flex-row desktop:items-center',
                    PANEL_CARD_HOVER_CLASS
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[clamp(0.9375rem,2.2vw,1rem)] font-medium text-[var(--ink-primary)]">
                        {pickText(proposal.senderTitle, locale)}
                      </h3>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span className="text-[12px] font-medium text-[var(--brand-text-hover)]">
                        {pickText(proposal.type, locale)}
                      </span>
                    </div>
                    <p className="text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                      {pickText(proposal.shareSummary, locale)}
                    </p>
                    <p
                      dir="ltr"
                      className="bidi-isolate text-[11px] tabular-nums text-[var(--ink-muted)]"
                    >
                      {proposal.submittedAt}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {status === 'accepted' ? (
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[var(--ink-primary)] bg-[var(--btn-start-bg)] px-3.5 text-[12px] font-medium text-[var(--btn-start-ink)]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{ld.proposalAcceptedLabel}</span>
                      </span>
                    ) : status === 'negotiating' ? (
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] px-3.5 text-[12px] font-medium text-[var(--ink-primary)]">
                        <span>{ld.proposalNegotiatingLabel}</span>
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() =>
                        respondToLandownerProposal(proposal.id, 'accepted')
                      }
                      className={cn(PANEL_PRIMARY_BTN_CLASS, 'h-9 px-3.5 text-[12px]')}
                    >
                      {ld.acceptProposalCta}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        respondToLandownerProposal(proposal.id, 'negotiating')
                      }
                      className={cn(PANEL_SECONDARY_BTN_CLASS, 'h-9 px-3.5 text-[12px]')}
                    >
                      {ld.negotiateProposalCta}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
