'use client';

import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  FileUp,
  MapPin,
  PencilLine,
  Plus,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { Locale } from '@/lib/config/site';
import { useAppContext } from '@/components/providers/app-provider';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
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
  DEMO_INITIAL_LEGAL_DOSSIER,
  MOCK_LANDOWNER_PROPOSALS,
  pickText,
  type LandownerPropertyRecord,
} from '@/lib/panel/mocks/panel-mocks';
import {
  extractZodFieldErrors,
  landownerLegalDossierSchema,
  normalizeDigits,
  type LandownerLegalDossierData,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  addLandownerProperty,
  cancelLandownerProposalNegotiation,
  respondToLandownerProposal,
  updateLandownerProperty,
  type LandownerPropertyPayload,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_CANCEL_BTN_CLASS,
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PANEL_TEXTAREA_CLASS,
  PanelAccordionGroup,
  PanelEmptyBlock,
  PanelField,
  PanelMultiSelect,
  PanelRadioGroup,
  PanelSelect,
  PanelStatusTag,
  PanelStickySplitFooter,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export type LandownerSectionId = 'overview' | 'properties' | 'proposals';

interface PropertyStage1Draft {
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

const INITIAL_STAGE1: PropertyStage1Draft = {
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

function propertyRecordToStage1(prop: LandownerPropertyRecord): PropertyStage1Draft {
  return {
    propertyType: (prop.propertyType as LandownerPropertyTypeId) ?? '',
    currentLandUse: (prop.currentLandUse as LandownerLandUseId) ?? '',
    totalLandAreaSqm: prop.areaSqm ?? '',
    existingBuiltAreaSqm: prop.existingBuiltAreaSqm ?? '',
    existingFloors: prop.existingFloors ?? '',
    currentState: (prop.currentState as LandownerCurrentStateId) ?? '',
    province: prop.province ?? '',
    city: prop.city ?? '',
    district: prop.district ?? '',
    accessType: (prop.accessType as LandownerAccessId) ?? '',
    ownershipStatus: (prop.ownershipStatus as OwnershipStatusId) ?? '',
    estimatedValue: prop.estimatedValue ?? '',
    notes: prop.notes ?? '',
  };
}

function CoordinateMapPicker({
  dossier,
  onChangeCoords,
  interactive,
  title,
  hint,
}: {
  readonly dossier: LandownerLegalDossierData;
  readonly onChangeCoords?: (lat: number, lng: number) => void;
  readonly interactive: boolean;
  readonly title: string;
  readonly hint: string;
}) {
  const handleMapClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !onChangeCoords) return;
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
    onChangeCoords(nextLat, nextLng);
  };

  const pinLeftPct = Math.max(
    6,
    Math.min(94, ((dossier.longitude - 51.31) / 0.22) * 100)
  );
  const pinTopPct = Math.max(
    8,
    Math.min(92, ((35.84 - dossier.latitude) / 0.14) * 100)
  );

  return (
    <div className="space-y-2.5 text-start">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[var(--ink-primary)]">
          {title}
        </span>
        <span
          dir="ltr"
          className="bidi-isolate text-[12px] tabular-nums text-[var(--ink-secondary)]"
        >
          LAT {dossier.latitude.toFixed(4)} · LNG {dossier.longitude.toFixed(4)}
        </span>
      </div>

      <div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={handleMapClick}
        onKeyDown={(e) => {
          if (interactive && onChangeCoords && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onChangeCoords(35.8044, 51.4162);
          }
        }}
        aria-label={title}
        className={cn(
          'relative h-[200px] w-full overflow-hidden rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-rail)]',
          interactive && 'cursor-crosshair'
        )}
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

        <div
          style={{ left: `${pinLeftPct}%`, top: `${pinTopPct}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--ink-primary)] bg-[var(--btn-start-bg)] text-[var(--btn-start-ink)]">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        {interactive ? (
          <div className="pointer-events-none absolute bottom-3 start-3 rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-header-glass)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)] backdrop-blur-md">
            {hint}
          </div>
        ) : null}
      </div>
    </div>
  );
}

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
  const { isRtl } = useAppContext();
  const ld = dict.workspace.landowner;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;

  /* Unified Properties + Legal Dossier State */
  const [viewMode, setViewMode] = useState<'list' | 'create_wizard' | 'detail'>(
    'list'
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [savedToast, setSavedToast] = useState(false);

  /* Draft state shared across Create Wizard & Detail Edit */
  const [stage1, setStage1] = useState<PropertyStage1Draft>(INITIAL_STAGE1);
  const [stage1Errors, setStage1Errors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [legalDossier, setLegalDossier] = useState<LandownerLegalDossierData>(
    DEMO_INITIAL_LEGAL_DOSSIER
  );
  const [legalErrors, setLegalErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});

  /* Proposal Preliminary Acceptance Confirmation Modal */
  const [confirmProposalId, setConfirmProposalId] = useState<string | null>(
    null
  );

  useBodyScrollLock(Boolean(confirmProposalId));

  useEffect(() => {
    if (!confirmProposalId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setConfirmProposalId(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmProposalId]);

  const selectedProperty = useMemo(
    () =>
      state.landownerProperties.find((p) => p.id === selectedPropertyId) ?? null,
    [state.landownerProperties, selectedPropertyId]
  );

  const hasBuilding =
    stage1.propertyType !== '' &&
    stage1.propertyType !== 'vacantLand' &&
    stage1.propertyType !== 'agriculturalProperty' &&
    stage1.currentState !== 'barrenLand';

  const validateStage1 = (): boolean => {
    const errs: Record<string, ValidationErrorKey> = {};
    if (!stage1.propertyType) errs.propertyType = 'required';
    if (!stage1.currentLandUse) errs.currentLandUse = 'required';
    const normalizedArea = normalizeDigits(stage1.totalLandAreaSqm).replace(
      /[,\s]/g,
      ''
    );
    if (!normalizedArea) {
      errs.totalLandAreaSqm = 'required';
    } else if (
      !Number.isFinite(Number(normalizedArea)) ||
      Number(normalizedArea) <= 0
    ) {
      errs.totalLandAreaSqm = 'invalidNumber';
    }
    if (hasBuilding && !stage1.existingBuiltAreaSqm.trim()) {
      errs.existingBuiltAreaSqm = 'required';
    }
    if (!stage1.currentState) errs.currentState = 'required';
    if (!stage1.province.trim()) errs.province = 'required';
    if (!stage1.city.trim()) errs.city = 'required';
    if (!stage1.district.trim()) errs.district = 'required';
    if (!stage1.accessType) errs.accessType = 'required';
    if (!stage1.ownershipStatus) errs.ownershipStatus = 'required';

    setStage1Errors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildPayload = (
    validatedLegal: LandownerLegalDossierData
  ): LandownerPropertyPayload => {
    const typeLabel =
      dict.options.landownerPropertyTypes[
        stage1.propertyType as LandownerPropertyTypeId
      ];
    const districtClean = stage1.district.trim();
    const title = `${typeLabel} — ${districtClean}`;
    const location = [
      stage1.province.trim(),
      stage1.city.trim(),
      districtClean,
    ]
      .filter(Boolean)
      .join('، ');
    const normalizedArea = normalizeDigits(stage1.totalLandAreaSqm).replace(
      /[,\s]/g,
      ''
    );

    return {
      title,
      location,
      areaSqm: normalizedArea,
      province: stage1.province.trim(),
      city: stage1.city.trim(),
      district: districtClean,
      propertyType: stage1.propertyType,
      currentLandUse: stage1.currentLandUse,
      currentState: stage1.currentState,
      accessType: stage1.accessType,
      ownershipStatus: stage1.ownershipStatus,
      estimatedValue: stage1.estimatedValue.trim(),
      existingBuiltAreaSqm: stage1.existingBuiltAreaSqm.trim(),
      existingFloors: stage1.existingFloors.trim(),
      notes: stage1.notes.trim(),
      legalDossier: validatedLegal,
    };
  };

  const openCreateWizard = () => {
    setSavedToast(false);
    setStage1(INITIAL_STAGE1);
    setStage1Errors({});
    setLegalDossier(DEMO_INITIAL_LEGAL_DOSSIER);
    setLegalErrors({});
    setWizardStep(1);
    setIsEditingDetail(false);
    setViewMode('create_wizard');
  };

  const openPropertyDetail = (prop: LandownerPropertyRecord) => {
    setSavedToast(false);
    setSelectedPropertyId(prop.id);
    setIsEditingDetail(false);
    setStage1Errors({});
    setLegalErrors({});
    setViewMode('detail');
  };

  const startEditingDetail = () => {
    if (!selectedProperty) return;
    setSavedToast(false);
    setStage1(propertyRecordToStage1(selectedProperty));
    setLegalDossier(selectedProperty.legalDossier ?? DEMO_INITIAL_LEGAL_DOSSIER);
    setStage1Errors({});
    setLegalErrors({});
    setIsEditingDetail(true);
  };

  const handleWizardSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (wizardStep === 1) {
      if (!validateStage1()) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setWizardStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const parsedLegal = landownerLegalDossierSchema.safeParse(legalDossier);
    if (!parsedLegal.success) {
      setLegalErrors(extractZodFieldErrors(parsedLegal.error));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLegalErrors({});
    addLandownerProperty(buildPayload(parsedLegal.data));
    setSavedToast(true);
    setViewMode('list');
  };

  const handleEditSave = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProperty) return;
    const s1Ok = validateStage1();
    const parsedLegal = landownerLegalDossierSchema.safeParse(legalDossier);
    if (!parsedLegal.success) {
      setLegalErrors(extractZodFieldErrors(parsedLegal.error));
    } else {
      setLegalErrors({});
    }
    if (!s1Ok || !parsedLegal.success) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    updateLandownerProperty(selectedProperty.id, buildPayload(parsedLegal.data));
    setIsEditingDetail(false);
    setSavedToast(true);
  };

  const renderStage1Fields = () => (
    <div className="flex flex-col gap-6">
      <PanelField
        id="lnd-prop-type"
        label={dict.fields.propertyType}
        required
        errorKey={stage1Errors.propertyType}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="lnd-prop-type"
          placeholder={dict.common.selectPlaceholder}
          value={stage1.propertyType}
          onChange={(val) =>
            setStage1((prev) => ({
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
        id="lnd-prop-use"
        label={dict.fields.currentLandUse}
        required
        errorKey={stage1Errors.currentLandUse}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="lnd-prop-use"
          placeholder={dict.common.selectPlaceholder}
          value={stage1.currentLandUse}
          onChange={(val) =>
            setStage1((prev) => ({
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
        id="lnd-prop-state"
        label={dict.fields.currentState}
        required
        errorKey={stage1Errors.currentState}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="lnd-prop-state"
          placeholder={dict.common.selectPlaceholder}
          value={stage1.currentState}
          onChange={(val) =>
            setStage1((prev) => ({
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

      <PanelField
        id="lnd-prop-area"
        label={dict.fields.totalLandAreaSqm}
        required
        errorKey={stage1Errors.totalLandAreaSqm}
        validationDict={dict.validation}
      >
        <input
          id="lnd-prop-area"
          type="text"
          inputMode="decimal"
          dir="ltr"
          value={stage1.totalLandAreaSqm}
          onChange={(e) =>
            setStage1((prev) => ({
              ...prev,
              totalLandAreaSqm: normalizeDigits(e.target.value),
            }))
          }
          className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start tabular-nums')}
        />
      </PanelField>

      {hasBuilding ? (
        <>
          <PanelField
            id="lnd-prop-built"
            label={dict.fields.existingBuiltAreaSqm}
            required
            errorKey={stage1Errors.existingBuiltAreaSqm}
            validationDict={dict.validation}
          >
            <input
              id="lnd-prop-built"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={stage1.existingBuiltAreaSqm}
              onChange={(e) =>
                setStage1((prev) => ({
                  ...prev,
                  existingBuiltAreaSqm: normalizeDigits(e.target.value),
                }))
              }
              className={cn(
                PANEL_INPUT_CLASS,
                'bidi-isolate text-start tabular-nums'
              )}
            />
          </PanelField>

          <PanelField
            id="lnd-prop-floors"
            label={dict.fields.existingFloors}
            optionalLabel={dict.common.optionalTag}
            validationDict={dict.validation}
          >
            <input
              id="lnd-prop-floors"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={stage1.existingFloors}
              onChange={(e) =>
                setStage1((prev) => ({
                  ...prev,
                  existingFloors: normalizeDigits(e.target.value),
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <PanelField
          id="lnd-prop-province"
          label={dict.fields.province}
          required
          errorKey={stage1Errors.province}
          validationDict={dict.validation}
        >
          <input
            id="lnd-prop-province"
            type="text"
            value={stage1.province}
            onChange={(e) =>
              setStage1((prev) => ({ ...prev, province: e.target.value }))
            }
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="lnd-prop-city"
          label={dict.fields.city}
          required
          errorKey={stage1Errors.city}
          validationDict={dict.validation}
        >
          <input
            id="lnd-prop-city"
            type="text"
            value={stage1.city}
            onChange={(e) =>
              setStage1((prev) => ({ ...prev, city: e.target.value }))
            }
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      </div>

      <PanelField
        id="lnd-prop-district"
        label={dict.fields.district}
        required
        errorKey={stage1Errors.district}
        validationDict={dict.validation}
      >
        <input
          id="lnd-prop-district"
          type="text"
          value={stage1.district}
          onChange={(e) =>
            setStage1((prev) => ({ ...prev, district: e.target.value }))
          }
          className={PANEL_INPUT_CLASS}
        />
      </PanelField>

      <PanelField
        id="lnd-prop-access"
        label={dict.fields.accessType}
        required
        errorKey={stage1Errors.accessType}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="lnd-prop-access"
          placeholder={dict.common.selectPlaceholder}
          value={stage1.accessType}
          onChange={(val) =>
            setStage1((prev) => ({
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
        id="lnd-prop-ownership"
        label={dict.fields.ownershipStatus}
        required
        errorKey={stage1Errors.ownershipStatus}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="lnd-prop-ownership"
          placeholder={dict.common.selectPlaceholder}
          value={stage1.ownershipStatus}
          onChange={(val) =>
            setStage1((prev) => ({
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
        id="lnd-prop-value"
        label={dict.fields.estimatedValue}
        optionalLabel={dict.common.optionalTag}
        validationDict={dict.validation}
      >
        <input
          id="lnd-prop-value"
          type="text"
          value={stage1.estimatedValue}
          onChange={(e) =>
            setStage1((prev) => ({
              ...prev,
              estimatedValue: normalizeDigits(e.target.value),
            }))
          }
          className={cn(PANEL_INPUT_CLASS, 'tabular-nums')}
        />
      </PanelField>

      <PanelField
        id="lnd-prop-notes"
        label={dict.fields.additionalNotes}
        optionalLabel={dict.common.optionalTag}
        validationDict={dict.validation}
      >
        <textarea
          id="lnd-prop-notes"
          value={stage1.notes}
          onChange={(e) =>
            setStage1((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder={dict.fields.additionalNotesPlaceholder}
          className={cn(PANEL_TEXTAREA_CLASS, 'min-h-[80px]')}
        />
      </PanelField>
    </div>
  );

  const renderStage2LegalFields = () => (
    <PanelAccordionGroup>
      <div className="flex flex-col gap-6">
        <CoordinateMapPicker
          dossier={legalDossier}
          interactive
          title={ld.mapPickerTitle}
          hint={ld.mapPickerHint}
          onChangeCoords={(lat, lng) =>
            setLegalDossier((prev) => ({ ...prev, latitude: lat, longitude: lng }))
          }
        />

        <PanelField
          id="lnd-address"
          label={ld.exactAddressLabel}
          required
          errorKey={legalErrors.exactAddress}
          validationDict={dict.validation}
        >
          <textarea
            id="lnd-address"
            value={legalDossier.exactAddress}
            onChange={(e) =>
              setLegalDossier((prev) => ({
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
          errorKey={legalErrors.postalCode}
          validationDict={dict.validation}
        >
          <input
            id="lnd-postal"
            type="text"
            inputMode="numeric"
            dir="ltr"
            maxLength={10}
            value={legalDossier.postalCode}
            onChange={(e) =>
              setLegalDossier((prev) => ({
                ...prev,
                postalCode: normalizeDigits(e.target.value)
                  .replace(/\D/g, '')
                  .slice(0, 10),
              }))
            }
            placeholder="1988612345"
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>

        <PanelField
          id="lnd-deed-type"
          label={ld.deedTypeLabel}
          required
          errorKey={legalErrors.deedType}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-deed-type"
            placeholder={dict.common.selectPlaceholder}
            value={legalDossier.deedType}
            onChange={(val: DeedTypeId) =>
              setLegalDossier((prev) => ({ ...prev, deedType: val }))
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
          errorKey={legalErrors.permitStatus}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-permit-status"
            placeholder={dict.common.selectPlaceholder}
            value={legalDossier.permitStatus}
            onChange={(val: PermitStatusId) =>
              setLegalDossier((prev) => ({ ...prev, permitStatus: val }))
            }
            options={PERMIT_STATUS_IDS.map((id) => ({
              value: id,
              label: dict.options.permitStatuses[id],
            }))}
          />
        </PanelField>

        <PanelField
          label={ld.mortgageLabel}
          required
          errorKey={legalErrors.hasMortgageOrLien}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            value={legalDossier.hasMortgageOrLien}
            onChange={(val: YesNoId) =>
              setLegalDossier((prev) => ({ ...prev, hasMortgageOrLien: val }))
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
          errorKey={legalErrors.hasLegalDispute}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            value={legalDossier.hasLegalDispute}
            onChange={(val: YesNoId) =>
              setLegalDossier((prev) => ({ ...prev, hasLegalDispute: val }))
            }
            options={YES_NO_IDS.map((id) => ({
              value: id,
              label: dict.options.yesNo[id],
            }))}
          />
        </PanelField>

        <PanelMultiSelect
          accordionId="lnd-utilities"
          title={ld.utilitiesLabel}
          required
          errorKey={legalErrors.utilities}
          validationDict={dict.validation}
          selectedValues={legalDossier.utilities}
          onChange={(next: UtilityId[]) =>
            setLegalDossier((prev) => ({ ...prev, utilities: next }))
          }
          options={UTILITY_IDS.map((id) => ({
            value: id,
            label: dict.options.utilities[id],
          }))}
        />

        {/* File Attachments */}
        <div className="space-y-3 text-start">
          <h3 className="text-[14px] font-medium text-[var(--ink-primary)]">
            {ld.documentsHeading}
          </h3>
          <div className="grid grid-cols-1 gap-3">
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
              const attached = legalDossier[doc.field];
              return (
                <label
                  key={doc.field}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-[4px] border border-[var(--grid-line)] p-4 transition-colors duration-200 hover:border-[var(--ink-primary)] hover:bg-[var(--surface-hover)]"
                >
                  <span className="text-[13px] font-medium text-[var(--ink-primary)]">
                    {doc.label}
                  </span>
                  <span className="inline-flex items-center gap-2 text-[12px] text-[var(--ink-secondary)]">
                    <FileUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="max-w-[180px] truncate">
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
                        setLegalDossier((prev) => ({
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
      </div>
    </PanelAccordionGroup>
  );

  const showAll = activeSection === 'overview';

  return (
    <div className="flex flex-col divide-y divide-[var(--grid-line)]">
      {/* 1) MERGED REGISTERED PROPERTIES & LEGAL DOSSIER */}
      {showAll || activeSection === 'properties' ? (
        viewMode === 'create_wizard' ? (
          <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom)-var(--grid-subbar))] flex-col desktop:min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))]">
            <PanelTabHeader
              stickyId="panel-landowner-create-wizard"
              title={
                wizardStep === 1 ? ld.wizardStep1Title : ld.wizardStep2Title
              }
              action={
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={PANEL_SECONDARY_BTN_CLASS}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.common.cancel}</span>
                </button>
              }
              mobileAction={
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label={dict.common.cancel}
                  className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                >
                  <X className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              }
            />

            <form
              onSubmit={handleWizardSubmit}
              noValidate
              className="flex flex-1 flex-col justify-between"
            >
              <div className="mx-auto w-full max-w-xl flex-1 space-y-6 px-4 py-6 desktop:px-8 desktop:py-10">
                <div className="flex items-center justify-between border-b border-[var(--grid-line)] pb-4 text-[12px] text-[var(--ink-muted)] tabular-nums">
                  <span>{ld.addPropertyCta}</span>
                  <span>
                    {dict.common.stepOf} {wizardStep} / 2
                  </span>
                </div>

                {wizardStep === 1 ? renderStage1Fields() : renderStage2LegalFields()}
              </div>

              <PanelStickySplitFooter
                startContent={
                  <button
                    type="button"
                    onClick={() => {
                      if (wizardStep === 1) {
                        setViewMode('list');
                      } else {
                        setWizardStep(1);
                      }
                    }}
                    className="flex w-full cursor-pointer items-center justify-start gap-3 p-4 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                  >
                    <BackIcon
                      className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <span className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                      {wizardStep === 1 ? dict.common.cancel : dict.common.back}
                    </span>
                  </button>
                }
                endContent={
                  <button
                    type="submit"
                    className="flex w-full cursor-pointer items-center justify-end gap-3 p-4 text-end transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                  >
                    <span className="truncate text-[14px] font-semibold text-[var(--brand-primary)]">
                      {wizardStep === 1
                        ? dict.common.saveAndContinue
                        : ld.saveLegalCta}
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
        ) : viewMode === 'detail' && selectedProperty ? (
          <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom)-var(--grid-subbar))] flex-col desktop:min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))]">
            <PanelTabHeader
              stickyId="panel-landowner-property-detail"
              title={
                isEditingDetail
                  ? ld.editPropertyCta
                  : pickText(selectedProperty.title, locale)
              }
              action={
                <div className="flex items-center gap-2">
                  {!isEditingDetail ? (
                    <button
                      type="button"
                      onClick={startEditingDetail}
                      className={PANEL_SECONDARY_BTN_CLASS}
                    >
                      <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ld.editPropertyCta}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingDetail(false);
                      setViewMode('list');
                    }}
                    className={PANEL_SECONDARY_BTN_CLASS}
                  >
                    <BackIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{ld.backToPropertiesCta}</span>
                  </button>
                </div>
              }
              mobileAction={
                !isEditingDetail ? (
                  <div className="flex h-full items-stretch">
                    <button
                      type="button"
                      onClick={startEditingDetail}
                      aria-label={ld.editPropertyCta}
                      className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                    >
                      <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      aria-label={ld.backToPropertiesCta}
                      className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                    >
                      <BackIcon className="h-[17px] w-[17px]" aria-hidden="true" />
                    </button>
                  </div>
                ) : undefined
              }
            />

            {isEditingDetail ? (
              <form
                onSubmit={handleEditSave}
                noValidate
                className="flex flex-1 flex-col justify-between"
              >
                <div className="mx-auto w-full max-w-xl flex-1 space-y-10 px-4 py-6 desktop:px-8 desktop:py-10">
                  <div className="space-y-4">
                    <h2 className="border-b border-[var(--grid-line)] pb-3 text-start text-[15px] font-medium text-[var(--ink-primary)]">
                      {ld.locationSpecsHeading}
                    </h2>
                    {renderStage1Fields()}
                  </div>

                  <div className="space-y-4">
                    <h2 className="border-b border-[var(--grid-line)] pb-3 text-start text-[15px] font-medium text-[var(--ink-primary)]">
                      {ld.legalSpecsHeading}
                    </h2>
                    {renderStage2LegalFields()}
                  </div>
                </div>

                <PanelStickySplitFooter
                  startContent={
                    <button
                      type="button"
                      onClick={() => setIsEditingDetail(false)}
                      className="flex w-full cursor-pointer items-center justify-start gap-3 p-4 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                    >
                      <X
                        className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                        aria-hidden="true"
                      />
                      <span className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                        {dict.common.cancel}
                      </span>
                    </button>
                  }
                  endContent={
                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-end gap-3 p-4 text-end transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                        aria-hidden="true"
                      />
                      <span className="truncate text-[14px] font-semibold text-[var(--brand-primary)]">
                        {dict.common.saveChanges}
                      </span>
                    </button>
                  }
                />
              </form>
            ) : (
              <section className="space-y-8 px-4 py-6 desktop:px-8 desktop:py-8">
                {savedToast ? (
                  <div className="flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{ld.propertySavedToast}</span>
                  </div>
                ) : null}

                {/* Summary Strip */}
                <div className="flex flex-col justify-between gap-4 border-b border-[var(--grid-line)] pb-6 sm:flex-row sm:items-center">
                  <div className="space-y-1.5 text-start">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                      <span dir="ltr" className="bidi-isolate font-medium tabular-nums">
                        {selectedProperty.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="bidi-isolate tabular-nums">
                        {selectedProperty.areaSqm} {dict.common.sqmUnit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(selectedProperty.location, locale)}</span>
                    </div>
                    <p className="text-[13px] text-[var(--ink-secondary)]">
                      {ld.appraisalTitle}:{' '}
                      <strong className="font-medium text-[var(--ink-primary)]">
                        {pickText(selectedProperty.appraisalStatus, locale)}
                      </strong>
                    </p>
                  </div>

                  <PanelStatusTag
                    tone={selectedProperty.legalCompleted ? 'approved' : 'pending'}
                    label={
                      selectedProperty.legalCompleted
                        ? ld.legalCompletedLabel
                        : ld.legalPendingLabel
                    }
                    icon={
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    }
                  />
                </div>

                {/* Stage 1 Physical & Technical Specifications */}
                <div className="space-y-3 text-start">
                  <h2 className="text-[15px] font-medium text-[var(--ink-primary)]">
                    {ld.locationSpecsHeading}
                  </h2>
                  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 desktop:grid-cols-3">
                    {[
                      {
                        key: 'type',
                        label: dict.fields.propertyType,
                        value: selectedProperty.propertyType
                          ? dict.options.landownerPropertyTypes[
                              selectedProperty.propertyType as LandownerPropertyTypeId
                            ]
                          : '—',
                      },
                      {
                        key: 'use',
                        label: dict.fields.currentLandUse,
                        value: selectedProperty.currentLandUse
                          ? dict.options.landownerLandUses[
                              selectedProperty.currentLandUse as LandownerLandUseId
                            ]
                          : '—',
                      },
                      {
                        key: 'state',
                        label: dict.fields.currentState,
                        value: selectedProperty.currentState
                          ? dict.options.landownerCurrentStates[
                              selectedProperty.currentState as LandownerCurrentStateId
                            ]
                          : '—',
                      },
                      {
                        key: 'access',
                        label: dict.fields.accessType,
                        value: selectedProperty.accessType
                          ? dict.options.landownerAccess[
                              selectedProperty.accessType as LandownerAccessId
                            ]
                          : '—',
                      },
                      {
                        key: 'ownership',
                        label: dict.fields.ownershipStatus,
                        value: selectedProperty.ownershipStatus
                          ? dict.options.ownershipStatuses[
                              selectedProperty.ownershipStatus as OwnershipStatusId
                            ]
                          : '—',
                      },
                      {
                        key: 'visit',
                        label: ld.siteVisitTitle,
                        value: selectedProperty.visitSchedule,
                        dirLtr: true,
                      },
                    ].map((row) => (
                      <div
                        key={row.key}
                        className="border-b border-[var(--grid-line)] py-3.5"
                      >
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {row.label}
                        </dt>
                        <dd
                          dir={row.dirLtr ? 'ltr' : undefined}
                          className={cn(
                            'mt-1 text-[13px] font-medium text-[var(--ink-primary)]',
                            row.dirLtr && 'bidi-isolate text-start tabular-nums'
                          )}
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Stage 2 Merged Legal & Map Specs */}
                {selectedProperty.legalDossier ? (
                  <div className="space-y-5 text-start">
                    <h2 className="text-[15px] font-medium text-[var(--ink-primary)]">
                      {ld.legalSpecsHeading}
                    </h2>

                    <CoordinateMapPicker
                      dossier={selectedProperty.legalDossier}
                      interactive={false}
                      title={ld.mapPickerTitle}
                      hint={ld.mapPickerHint}
                    />

                    <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 desktop:grid-cols-3">
                      <div className="border-b border-[var(--grid-line)] py-3.5 sm:col-span-2">
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {ld.exactAddressLabel}
                        </dt>
                        <dd className="mt-1 text-[13px] font-medium text-[var(--ink-primary)]">
                          {selectedProperty.legalDossier.exactAddress || '—'}
                        </dd>
                      </div>
                      <div className="border-b border-[var(--grid-line)] py-3.5">
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {ld.postalCodeLabel}
                        </dt>
                        <dd
                          dir="ltr"
                          className="bidi-isolate mt-1 text-start text-[13px] font-medium tabular-nums text-[var(--ink-primary)]"
                        >
                          {selectedProperty.legalDossier.postalCode || '—'}
                        </dd>
                      </div>
                      <div className="border-b border-[var(--grid-line)] py-3.5">
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {ld.deedTypeLabel}
                        </dt>
                        <dd className="mt-1 text-[13px] font-medium text-[var(--ink-primary)]">
                          {
                            dict.options.deedTypes[
                              selectedProperty.legalDossier.deedType
                            ]
                          }
                        </dd>
                      </div>
                      <div className="border-b border-[var(--grid-line)] py-3.5">
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {ld.permitStatusLabel}
                        </dt>
                        <dd className="mt-1 text-[13px] font-medium text-[var(--ink-primary)]">
                          {
                            dict.options.permitStatuses[
                              selectedProperty.legalDossier.permitStatus
                            ]
                          }
                        </dd>
                      </div>
                      <div className="border-b border-[var(--grid-line)] py-3.5">
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {ld.utilitiesLabel}
                        </dt>
                        <dd className="mt-1 text-[13px] font-medium text-[var(--ink-primary)]">
                          {selectedProperty.legalDossier.utilities.length > 0
                            ? selectedProperty.legalDossier.utilities
                                .map((u) => dict.options.utilities[u])
                                .join(' · ')
                            : '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ) : null}
              </section>
            )}
          </div>
        ) : (
          <div>
            <PanelTabHeader
              stickyId="panel-landowner-properties"
              title={ld.propertiesTitle}
              action={
                <button
                  type="button"
                  onClick={openCreateWizard}
                  className={PANEL_PRIMARY_BTN_CLASS}
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ld.addPropertyCta}</span>
                </button>
              }
              mobileAction={
                <button
                  type="button"
                  onClick={openCreateWizard}
                  aria-label={ld.addPropertyCta}
                  className={PANEL_MOBILE_STICKY_ACTION_CLASS}
                >
                  <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
              }
            />

            <section className="px-4 py-6 desktop:px-8 desktop:py-8">
              <p className="mb-6 text-start text-[13px] leading-[1.6] text-[var(--ink-secondary)]">
                {ld.propertiesSubtitle}
              </p>

              {savedToast ? (
                <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[color-mix(in_srgb,var(--brand-primary)_10%,transparent)] px-4 py-3 text-start text-[13px] font-medium text-[var(--brand-primary)]">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{ld.propertySavedToast}</span>
                </div>
              ) : null}

              {state.landownerProperties.length === 0 ? (
                <PanelEmptyBlock
                  title={dict.common.states.emptyTitle}
                  subtitle={dict.common.states.emptySubtitle}
                  actionLabel={ld.addPropertyCta}
                  onAction={openCreateWizard}
                />
              ) : (
                <div className="grid grid-cols-1 gap-x-8 desktop:grid-cols-2">
                  {state.landownerProperties.map((prop) => (
                    <button
                      key={prop.id}
                      type="button"
                      onClick={() => openPropertyDetail(prop)}
                      className="flex cursor-pointer flex-col justify-between gap-5 border-b border-[var(--grid-line)] px-0 py-5 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] sm:px-2"
                    >
                      <div className="w-full space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
                          <span className="flex items-center gap-2">
                            <span
                              dir="ltr"
                              className="bidi-isolate font-medium tabular-nums"
                            >
                              {prop.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span dir="ltr" className="bidi-isolate tabular-nums">
                              {prop.areaSqm} {dict.common.sqmUnit}
                            </span>
                          </span>
                          <PanelStatusTag
                            tone={prop.legalCompleted ? 'approved' : 'pending'}
                            label={
                              prop.legalCompleted
                                ? ld.legalCompletedLabel
                                : ld.legalPendingLabel
                            }
                          />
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

                      <div className="w-full space-y-2 border-t border-[var(--grid-line)] pt-3 text-[12px]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[var(--ink-muted)]">
                            {ld.appraisalTitle}
                          </span>
                          <span className="font-medium text-[var(--ink-primary)]">
                            {pickText(prop.appraisalStatus, locale)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[var(--ink-muted)]">
                            {ld.siteVisitTitle}
                          </span>
                          <span
                            dir="ltr"
                            className="bidi-isolate tabular-nums text-[var(--ink-secondary)]"
                          >
                            {prop.visitSchedule}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )
      ) : null}

      {/* 2) INCOMING INVESTMENT & JOINT-VENTURE PROPOSALS */}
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

            <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
              {MOCK_LANDOWNER_PROPOSALS.map((proposal) => {
                const status = state.proposalStatuses[proposal.id];
                return (
                  <div
                    key={proposal.id}
                    className="flex flex-col justify-between gap-4 px-0 py-4 text-start desktop:flex-row desktop:items-center desktop:py-5"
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
                        <PanelStatusTag
                          tone="approved"
                          label={ld.proposalAcceptedLabel}
                          icon={
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          }
                        />
                      ) : status === 'negotiating' ? (
                        <button
                          type="button"
                          onClick={() =>
                            cancelLandownerProposalNegotiation(proposal.id)
                          }
                          className={PANEL_CANCEL_BTN_CLASS}
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ld.cancelNegotiationCta}</span>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmProposalId(proposal.id)}
                            className={cn(
                              PANEL_PRIMARY_BTN_CLASS,
                              'h-9 px-3.5 text-[12px]'
                            )}
                          >
                            {ld.acceptProposalCta}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              respondToLandownerProposal(
                                proposal.id,
                                'negotiating'
                              )
                            }
                            className={cn(
                              PANEL_SECONDARY_BTN_CLASS,
                              'h-9 px-3.5 text-[12px]'
                            )}
                          >
                            {ld.negotiateProposalCta}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Preliminary Acceptance Confirmation Modal */}
          <AnimatePresence>
            {confirmProposalId ? (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={ld.confirmProposalTitle}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
              >
                <button
                  type="button"
                  aria-label={dict.common.cancel}
                  onClick={() => setConfirmProposalId(null)}
                  className="fixed inset-0 cursor-default"
                />

                <motion.div
                  data-scroll-lock-allow=""
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 w-full max-w-md rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] shadow-2xl"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--grid-line)] px-5 py-4">
                    <h2 className="text-[16px] font-medium text-[var(--ink-primary)]">
                      {ld.confirmProposalTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setConfirmProposalId(null)}
                      aria-label={dict.common.cancel}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-5 p-5 text-start">
                    <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
                      {ld.confirmProposalMessage}
                    </p>

                    <div className="grid w-full grid-cols-1 gap-2.5 border-t border-[var(--grid-line)] pt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setConfirmProposalId(null)}
                        className={cn(PANEL_SECONDARY_BTN_CLASS, 'w-full')}
                      >
                        {dict.common.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          respondToLandownerProposal(
                            confirmProposalId,
                            'accepted'
                          );
                          setConfirmProposalId(null);
                        }}
                        className={cn(PANEL_PRIMARY_BTN_CLASS, 'w-full')}
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>{ld.confirmProposalCta}</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  );
}
