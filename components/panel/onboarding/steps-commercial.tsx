'use client';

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
  DOCS_STATUS_IDS,
  INVESTOR_ACTIVITY_TYPE_IDS,
  INVESTOR_CAPITAL_RANGE_IDS,
  INVESTOR_CAPITAL_TYPE_IDS,
  INVESTOR_EXP_DOMAIN_IDS,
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
  NEGOTIATION_IDS,
  OUTSIDE_CITY_IDS,
  OWNERSHIP_STATUS_IDS,
  URBAN_TEXTURE_IDS,
  VISIT_AVAILABILITY_IDS,
  YES_NO_IDS,
  type EntityType,
} from '@/lib/panel/config/roles';
import type { StepRendererProps } from '@/components/panel/onboarding/steps-creative';
import {
  PANEL_INPUT_CLASS,
  PANEL_TEXTAREA_CLASS,
  PanelField,
  PanelGuidanceBox,
  PanelMultiSelect,
  PanelRadioGroup,
  PanelSelect,
  type ChoiceOption,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

function toOptions<T extends string>(
  ids: readonly T[],
  labels: Readonly<Record<T, string>>
): ChoiceOption<T>[] {
  return ids.map((id) => ({ value: id, label: labels[id] }));
}

function getStr(values: Record<string, unknown>, key: string): string {
  const v = values[key];
  return typeof v === 'string' ? v : '';
}

function getArr(values: Record<string, unknown>, key: string): string[] {
  const v = values[key];
  return Array.isArray(v) ? (v as string[]) : [];
}

/* ============================================================================
   SHARED COMMERCIAL STEP 1: IDENTITY (CLIENT, INVESTOR, LANDOWNER)
   ============================================================================ */

export function CommercialStep1Fields({
  values,
  setField,
  errors,
  dict,
  phoneVerified,
}: StepRendererProps & { readonly phoneVerified: boolean }) {
  const entityType = (getStr(values, 'entityType') || 'individual') as EntityType;

  return (
    <div className="space-y-7">
      <PanelField
        label={dict.fields.entityType}
        required
        errorKey={errors.entityType}
        validationDict={dict.validation}
      >
        <PanelRadioGroup
          options={[
            { value: 'individual', label: dict.options.entityTypes.individual },
            { value: 'legal', label: dict.options.entityTypes.legal },
          ]}
          value={entityType}
          onChange={(v) => setField('entityType', v)}
          columns={2}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          id="com-fullName"
          label={dict.fields.fullName}
          required
          errorKey={errors.fullName}
          validationDict={dict.validation}
        >
          <input
            id="com-fullName"
            type="text"
            value={getStr(values, 'fullName')}
            onChange={(e) => setField('fullName', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="com-phone"
          label={dict.fields.phone}
          required
          badge={phoneVerified ? dict.common.verifiedBadge : undefined}
          errorKey={errors.phone}
          validationDict={dict.validation}
        >
          <input
            id="com-phone"
            type="tel"
            dir="ltr"
            value={getStr(values, 'phone')}
            onChange={(e) => setField('phone', e.target.value)}
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="com-email"
          label={dict.fields.email}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.email}
          validationDict={dict.validation}
        >
          <input
            id="com-email"
            type="email"
            dir="ltr"
            value={getStr(values, 'email')}
            onChange={(e) => setField('email', e.target.value)}
            className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start')}
          />
        </PanelField>

        <PanelField
          id="com-province"
          label={dict.fields.province}
          required
          errorKey={errors.province}
          validationDict={dict.validation}
        >
          <input
            id="com-province"
            type="text"
            value={getStr(values, 'province')}
            onChange={(e) => setField('province', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="com-city"
          label={dict.fields.city}
          required
          errorKey={errors.city}
          validationDict={dict.validation}
        >
          <input
            id="com-city"
            type="text"
            value={getStr(values, 'city')}
            onChange={(e) => setField('city', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      </div>

      {entityType === 'legal' ? (
        <div className="grid grid-cols-1 gap-5 rounded-[4px] border border-[var(--grid-line)] p-5 desktop:grid-cols-3">
          <PanelField
            id="com-companyName"
            label={dict.fields.companyName}
            required
            errorKey={errors.companyName}
            validationDict={dict.validation}
          >
            <input
              id="com-companyName"
              type="text"
              value={getStr(values, 'companyName')}
              onChange={(e) => setField('companyName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="com-nationalId"
            label={dict.fields.nationalId}
            required
            errorKey={errors.nationalId}
            validationDict={dict.validation}
          >
            <input
              id="com-nationalId"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={getStr(values, 'nationalId')}
              onChange={(e) => setField('nationalId', e.target.value)}
              className={cn(
                PANEL_INPUT_CLASS,
                'bidi-isolate text-start tabular-nums'
              )}
            />
          </PanelField>

          <PanelField
            id="com-repName"
            label={dict.fields.representativeName}
            required
            errorKey={errors.representativeName}
            validationDict={dict.validation}
          >
            <input
              id="com-repName"
              type="text"
              value={getStr(values, 'representativeName')}
              onChange={(e) => setField('representativeName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
   D) CLIENT — STEP 2 & STEP 3
   ============================================================================ */

export function ClientStep2Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  return (
    <div className="space-y-8">
      <PanelField
        label={dict.fields.projectTypes}
        required
        errorKey={errors.projectTypes}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(
            CLIENT_PROJECT_TYPE_IDS,
            dict.options.clientProjectTypes
          )}
          selectedValues={getArr(values, 'projectTypes')}
          onChange={(next) => setField('projectTypes', next)}
        />
      </PanelField>

      <div className="space-y-3">
        <h3 className="text-[13px] font-medium text-[var(--ink-primary)]">
          {dict.fields.projectLocationHeading}
          <span className="ms-1 text-[var(--brand-primary)]">*</span>
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 desktop:grid-cols-4">
          <PanelField
            id="cli-country"
            label={dict.fields.country}
            required
            errorKey={errors.projectCountry}
            validationDict={dict.validation}
          >
            <input
              id="cli-country"
              type="text"
              value={getStr(values, 'projectCountry')}
              onChange={(e) => setField('projectCountry', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="cli-province"
            label={dict.fields.province}
            required
            errorKey={errors.projectProvince}
            validationDict={dict.validation}
          >
            <input
              id="cli-province"
              type="text"
              value={getStr(values, 'projectProvince')}
              onChange={(e) => setField('projectProvince', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="cli-city"
            label={dict.fields.city}
            required
            errorKey={errors.projectCity}
            validationDict={dict.validation}
          >
            <input
              id="cli-city"
              type="text"
              value={getStr(values, 'projectCity')}
              onChange={(e) => setField('projectCity', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="cli-district"
            label={dict.fields.district}
            required
            errorKey={errors.projectDistrict}
            validationDict={dict.validation}
          >
            <input
              id="cli-district"
              type="text"
              value={getStr(values, 'projectDistrict')}
              onChange={(e) => setField('projectDistrict', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>
        </div>
      </div>

      <PanelField
        id="cli-siteStatus"
        label={dict.fields.siteStatus}
        required
        errorKey={errors.siteStatus}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="cli-siteStatus"
          placeholder={dict.common.selectPlaceholder}
          options={toOptions(
            CLIENT_SITE_STATUS_IDS,
            dict.options.clientSiteStatuses
          )}
          value={getStr(values, 'siteStatus')}
          onChange={(v) => setField('siteStatus', v)}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="cli-landArea"
          label={dict.fields.landAreaSqm}
          required
          errorKey={errors.landAreaSqm}
          validationDict={dict.validation}
        >
          <input
            id="cli-landArea"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={getStr(values, 'landAreaSqm')}
            onChange={(e) => setField('landAreaSqm', e.target.value)}
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>

        <PanelField
          id="cli-floorArea"
          label={dict.fields.targetFloorAreaSqm}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.targetFloorAreaSqm}
          validationDict={dict.validation}
        >
          <input
            id="cli-floorArea"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={getStr(values, 'targetFloorAreaSqm')}
            onChange={(e) => setField('targetFloorAreaSqm', e.target.value)}
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>

        <PanelField
          id="cli-floors"
          label={dict.fields.targetFloors}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.targetFloors}
          validationDict={dict.validation}
        >
          <input
            id="cli-floors"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={getStr(values, 'targetFloors')}
            onChange={(e) => setField('targetFloors', e.target.value)}
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          id="cli-propertyState"
          label={dict.fields.propertyState}
          required
          errorKey={errors.propertyState}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="cli-propertyState"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              CLIENT_PROPERTY_STATE_IDS,
              dict.options.clientPropertyStates
            )}
            value={getStr(values, 'propertyState')}
            onChange={(v) => setField('propertyState', v)}
          />
        </PanelField>

        <PanelField
          id="cli-projectStage"
          label={dict.fields.projectStage}
          required
          errorKey={errors.projectStage}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="cli-projectStage"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              CLIENT_PROJECT_STAGE_IDS,
              dict.options.clientProjectStages
            )}
            value={getStr(values, 'projectStage')}
            onChange={(v) => setField('projectStage', v)}
          />
        </PanelField>
      </div>
    </div>
  );
}

export function ClientStep3Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  return (
    <div className="space-y-8">
      <PanelField
        label={dict.fields.servicesNeeded}
        required
        errorKey={errors.servicesNeeded}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(CLIENT_SERVICE_IDS, dict.options.clientServices)}
          selectedValues={getArr(values, 'servicesNeeded')}
          onChange={(next) => setField('servicesNeeded', next)}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="cli-startTimeline"
          label={dict.fields.startTimeline}
          required
          errorKey={errors.startTimeline}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="cli-startTimeline"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              CLIENT_START_TIME_IDS,
              dict.options.clientStartTimes
            )}
            value={getStr(values, 'startTimeline')}
            onChange={(v) => setField('startTimeline', v)}
          />
        </PanelField>

        <PanelField
          id="cli-collaboration"
          label={dict.fields.collaborationMode}
          required
          errorKey={errors.collaborationMode}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="cli-collaboration"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              CLIENT_COLLABORATION_IDS,
              dict.options.clientCollaborations
            )}
            value={getStr(values, 'collaborationMode')}
            onChange={(v) => setField('collaborationMode', v)}
          />
        </PanelField>

        <PanelField
          id="cli-budget"
          label={dict.fields.budgetRange}
          required
          errorKey={errors.budgetRange}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="cli-budget"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(CLIENT_BUDGET_IDS, dict.options.clientBudgets)}
            value={getStr(values, 'budgetRange')}
            onChange={(v) => setField('budgetRange', v)}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          label={dict.fields.hasPriorArchOrder}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasPriorArchOrder') || 'no'}
            onChange={(v) => setField('hasPriorArchOrder', v)}
            columns={2}
          />
        </PanelField>

        <PanelField
          label={dict.fields.hasCurrentTeam}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasCurrentTeam') || 'no'}
            onChange={(v) => setField('hasCurrentTeam', v)}
            columns={2}
          />
        </PanelField>

        <PanelField
          label={dict.fields.documentsStatus}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(DOCS_STATUS_IDS, dict.options.docsStatus)}
            value={getStr(values, 'documentsStatus') || 'no'}
            onChange={(v) => setField('documentsStatus', v)}
            columns={3}
          />
        </PanelField>
      </div>

      <PanelField
        id="cli-notes"
        label={dict.fields.additionalNotes}
        optionalLabel={dict.common.optionalTag}
        validationDict={dict.validation}
      >
        <textarea
          id="cli-notes"
          value={getStr(values, 'additionalNotes')}
          onChange={(e) => setField('additionalNotes', e.target.value)}
          placeholder={dict.fields.additionalNotesPlaceholder}
          className={PANEL_TEXTAREA_CLASS}
        />
      </PanelField>
    </div>
  );
}

/* ============================================================================
   E) INVESTOR — STEP 2 & STEP 3
   ============================================================================ */

export function InvestorStep2Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const locationSelected = getStr(values, 'locationSelected');
  const isLocated = locationSelected === 'yes';

  return (
    <div className="space-y-8">
      <PanelField
        label={dict.fields.investorSectors}
        required
        errorKey={errors.sectors}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(INVESTOR_SECTOR_IDS, dict.options.investorSectors)}
          selectedValues={getArr(values, 'sectors')}
          onChange={(next) => setField('sectors', next)}
        />
      </PanelField>

      <PanelField
        label={dict.fields.locationSelected}
        required
        errorKey={errors.locationSelected}
        validationDict={dict.validation}
      >
        <PanelRadioGroup
          options={toOptions(YES_NO_IDS, dict.options.yesNo)}
          value={locationSelected}
          onChange={(v) => setField('locationSelected', v)}
          columns={2}
        />
      </PanelField>

      {isLocated ? (
        <div className="space-y-6 rounded-[4px] border border-[var(--grid-line)] p-5">
          <h3 className="text-[13px] font-medium text-[var(--ink-primary)]">
            {dict.fields.investorLocationHeading}
            <span className="ms-1 text-[var(--brand-primary)]">*</span>
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 desktop:grid-cols-4">
            <PanelField
              id="inv-country"
              label={dict.fields.country}
              required
              errorKey={errors.projectCountry}
              validationDict={dict.validation}
            >
              <input
                id="inv-country"
                type="text"
                value={getStr(values, 'projectCountry')}
                onChange={(e) => setField('projectCountry', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>

            <PanelField
              id="inv-province"
              label={dict.fields.province}
              required
              errorKey={errors.projectProvince}
              validationDict={dict.validation}
            >
              <input
                id="inv-province"
                type="text"
                value={getStr(values, 'projectProvince')}
                onChange={(e) => setField('projectProvince', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>

            <PanelField
              id="inv-city"
              label={dict.fields.city}
              required
              errorKey={errors.projectCity}
              validationDict={dict.validation}
            >
              <input
                id="inv-city"
                type="text"
                value={getStr(values, 'projectCity')}
                onChange={(e) => setField('projectCity', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>

            <PanelField
              id="inv-district"
              label={dict.fields.district}
              required
              errorKey={errors.projectDistrict}
              validationDict={dict.validation}
            >
              <input
                id="inv-district"
                type="text"
                value={getStr(values, 'projectDistrict')}
                onChange={(e) => setField('projectDistrict', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>
          </div>

          <PanelField
            label={dict.fields.urbanTexture}
            errorKey={errors.urbanTexture}
            validationDict={dict.validation}
          >
            <PanelRadioGroup
              options={toOptions(URBAN_TEXTURE_IDS, dict.options.urbanTextures)}
              value={getStr(values, 'urbanTexture')}
              onChange={(v) => setField('urbanTexture', v)}
              columns={3}
            />
          </PanelField>
        </div>
      ) : null}

      <PanelField
        label={dict.fields.preferredGeoScopes}
        required
        errorKey={errors.preferredGeoScopes}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(
            INVESTOR_GEO_SCOPE_IDS,
            dict.options.investorGeoScopes
          )}
          selectedValues={getArr(values, 'preferredGeoScopes')}
          onChange={(next) => setField('preferredGeoScopes', next)}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          id="inv-activityType"
          label={dict.fields.investorActivityType}
          required
          errorKey={errors.activityType}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="inv-activityType"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              INVESTOR_ACTIVITY_TYPE_IDS,
              dict.options.investorActivityTypes
            )}
            value={getStr(values, 'activityType')}
            onChange={(v) => setField('activityType', v)}
          />
        </PanelField>

        <PanelField
          id="inv-desiredRole"
          label={dict.fields.investorDesiredRole}
          required
          errorKey={errors.desiredRole}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="inv-desiredRole"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(INVESTOR_ROLE_IDS, dict.options.investorRoles)}
            value={getStr(values, 'desiredRole')}
            onChange={(v) => setField('desiredRole', v)}
          />
        </PanelField>
      </div>
    </div>
  );
}

export function InvestorStep3Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const isLocated = getStr(values, 'locationSelected') === 'yes';
  const hasInvestedBefore = getStr(values, 'hasInvestedBefore') || 'no';

  return (
    <div className="space-y-8">
      {isLocated ? (
        <div className="grid grid-cols-1 gap-5 rounded-[4px] border border-[var(--grid-line)] p-5 desktop:grid-cols-3">
          <PanelField
            id="inv-landArea"
            label={dict.fields.landAreaSqm}
            optionalLabel={dict.common.optionalTag}
            errorKey={errors.landAreaSqm}
            validationDict={dict.validation}
          >
            <input
              id="inv-landArea"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={getStr(values, 'landAreaSqm')}
              onChange={(e) => setField('landAreaSqm', e.target.value)}
              className={cn(
                PANEL_INPUT_CLASS,
                'bidi-isolate text-start tabular-nums'
              )}
            />
          </PanelField>

          <PanelField
            label={dict.fields.permitActionTaken}
            validationDict={dict.validation}
          >
            <PanelRadioGroup
              options={toOptions(YES_NO_IDS, dict.options.yesNo)}
              value={getStr(values, 'permitActionTaken')}
              onChange={(v) => setField('permitActionTaken', v)}
              columns={2}
            />
          </PanelField>

          <PanelField
            label={dict.fields.tourismFacilityDecided}
            validationDict={dict.validation}
          >
            <PanelRadioGroup
              options={toOptions(YES_NO_IDS, dict.options.yesNo)}
              value={getStr(values, 'tourismFacilityDecided')}
              onChange={(v) => setField('tourismFacilityDecided', v)}
              columns={2}
            />
          </PanelField>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="inv-capitalRange"
          label={dict.fields.capitalRange}
          required
          errorKey={errors.capitalRange}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="inv-capitalRange"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              INVESTOR_CAPITAL_RANGE_IDS,
              dict.options.investorCapitalRanges
            )}
            value={getStr(values, 'capitalRange')}
            onChange={(v) => setField('capitalRange', v)}
          />
        </PanelField>

        <PanelField
          id="inv-capitalType"
          label={dict.fields.capitalType}
          required
          errorKey={errors.capitalType}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="inv-capitalType"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              INVESTOR_CAPITAL_TYPE_IDS,
              dict.options.investorCapitalTypes
            )}
            value={getStr(values, 'capitalType')}
            onChange={(v) => setField('capitalType', v)}
          />
        </PanelField>

        <PanelField
          id="inv-timeHorizon"
          label={dict.fields.timeHorizon}
          required
          errorKey={errors.timeHorizon}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="inv-timeHorizon"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(INVESTOR_HORIZON_IDS, dict.options.investorHorizons)}
            value={getStr(values, 'timeHorizon')}
            onChange={(v) => setField('timeHorizon', v)}
          />
        </PanelField>
      </div>

      <PanelField
        label={dict.fields.primaryGoals}
        required
        errorKey={errors.primaryGoals}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(INVESTOR_GOAL_IDS, dict.options.investorGoals)}
          selectedValues={getArr(values, 'primaryGoals')}
          onChange={(next) => setField('primaryGoals', next)}
        />
      </PanelField>

      <PanelField
        label={dict.fields.hasInvestedBefore}
        validationDict={dict.validation}
      >
        <PanelRadioGroup
          options={toOptions(YES_NO_IDS, dict.options.yesNo)}
          value={hasInvestedBefore}
          onChange={(v) => setField('hasInvestedBefore', v)}
          columns={2}
        />
      </PanelField>

      {hasInvestedBefore === 'yes' ? (
        <PanelField
          label={dict.fields.experienceDomains}
          required
          errorKey={errors.experienceDomains}
          validationDict={dict.validation}
        >
          <PanelMultiSelect
            options={toOptions(
              INVESTOR_EXP_DOMAIN_IDS,
              dict.options.investorExpDomains
            )}
            selectedValues={getArr(values, 'experienceDomains')}
            onChange={(next) => setField('experienceDomains', next)}
          />
        </PanelField>
      ) : null}

      <PanelField
        label={dict.fields.servicesFromRasman}
        required
        errorKey={errors.servicesFromRasman}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(
            INVESTOR_SERVICE_IDS,
            dict.options.investorServices
          )}
          selectedValues={getArr(values, 'servicesFromRasman')}
          onChange={(next) => setField('servicesFromRasman', next)}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          label={dict.fields.hasSpecificProject}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasSpecificProject') || 'no'}
            onChange={(v) => setField('hasSpecificProject', v)}
            columns={2}
          />
        </PanelField>

        <PanelField
          label={dict.fields.canPartnerOutsideCity}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(OUTSIDE_CITY_IDS, dict.options.outsideCity)}
            value={getStr(values, 'canPartnerOutsideCity') || 'conditional'}
            onChange={(v) => setField('canPartnerOutsideCity', v)}
            columns={3}
          />
        </PanelField>
      </div>

      <PanelField
        id="inv-notes"
        label={dict.fields.additionalNotes}
        optionalLabel={dict.common.optionalTag}
        validationDict={dict.validation}
      >
        <textarea
          id="inv-notes"
          value={getStr(values, 'additionalNotes')}
          onChange={(e) => setField('additionalNotes', e.target.value)}
          placeholder={dict.fields.additionalNotesPlaceholder}
          className={PANEL_TEXTAREA_CLASS}
        />
      </PanelField>
    </div>
  );
}

/* ============================================================================
   F) LANDOWNER — STEP 2 & STEP 3
   ============================================================================ */

export function LandownerStep2Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const propertyType = getStr(values, 'propertyType');
  const currentState = getStr(values, 'currentState');
  const hasBuilding =
    propertyType !== '' &&
    propertyType !== 'vacantLand' &&
    propertyType !== 'agriculturalProperty' &&
    currentState !== 'barrenLand';

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          id="lnd-propertyType"
          label={dict.fields.propertyType}
          required
          errorKey={errors.propertyType}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-propertyType"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              LANDOWNER_PROPERTY_TYPE_IDS,
              dict.options.landownerPropertyTypes
            )}
            value={propertyType}
            onChange={(v) => setField('propertyType', v)}
          />
        </PanelField>

        <PanelField
          id="lnd-landUse"
          label={dict.fields.currentLandUse}
          required
          errorKey={errors.currentLandUse}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-landUse"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              LANDOWNER_LAND_USE_IDS,
              dict.options.landownerLandUses
            )}
            value={getStr(values, 'currentLandUse')}
            onChange={(v) => setField('currentLandUse', v)}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="lnd-totalArea"
          label={dict.fields.totalLandAreaSqm}
          required
          errorKey={errors.totalLandAreaSqm}
          validationDict={dict.validation}
        >
          <input
            id="lnd-totalArea"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={getStr(values, 'totalLandAreaSqm')}
            onChange={(e) => setField('totalLandAreaSqm', e.target.value)}
            className={cn(
              PANEL_INPUT_CLASS,
              'bidi-isolate text-start tabular-nums'
            )}
          />
        </PanelField>

        {hasBuilding ? (
          <>
            <PanelField
              id="lnd-builtArea"
              label={dict.fields.existingBuiltAreaSqm}
              required
              errorKey={errors.existingBuiltAreaSqm}
              validationDict={dict.validation}
            >
              <input
                id="lnd-builtArea"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={getStr(values, 'existingBuiltAreaSqm')}
                onChange={(e) =>
                  setField('existingBuiltAreaSqm', e.target.value)
                }
                className={cn(
                  PANEL_INPUT_CLASS,
                  'bidi-isolate text-start tabular-nums'
                )}
              />
            </PanelField>

            <PanelField
              id="lnd-floors"
              label={dict.fields.existingFloors}
              optionalLabel={dict.common.optionalTag}
              errorKey={errors.existingFloors}
              validationDict={dict.validation}
            >
              <input
                id="lnd-floors"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={getStr(values, 'existingFloors')}
                onChange={(e) => setField('existingFloors', e.target.value)}
                className={cn(
                  PANEL_INPUT_CLASS,
                  'bidi-isolate text-start tabular-nums'
                )}
              />
            </PanelField>
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-2">
        <PanelField
          id="lnd-currentState"
          label={dict.fields.currentState}
          required
          errorKey={errors.currentState}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-currentState"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              LANDOWNER_CURRENT_STATE_IDS,
              dict.options.landownerCurrentStates
            )}
            value={currentState}
            onChange={(v) => setField('currentState', v)}
          />
        </PanelField>

        <PanelField
          id="lnd-accessType"
          label={dict.fields.accessType}
          required
          errorKey={errors.accessType}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-accessType"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              LANDOWNER_ACCESS_IDS,
              dict.options.landownerAccess
            )}
            value={getStr(values, 'accessType')}
            onChange={(v) => setField('accessType', v)}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="lnd-province"
          label={dict.fields.province}
          required
          errorKey={errors.province}
          validationDict={dict.validation}
        >
          <input
            id="lnd-province"
            type="text"
            value={getStr(values, 'province')}
            onChange={(e) => setField('province', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="lnd-city"
          label={dict.fields.city}
          required
          errorKey={errors.city}
          validationDict={dict.validation}
        >
          <input
            id="lnd-city"
            type="text"
            value={getStr(values, 'city')}
            onChange={(e) => setField('city', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="lnd-district"
          label={dict.fields.district}
          required
          errorKey={errors.district}
          validationDict={dict.validation}
        >
          <input
            id="lnd-district"
            type="text"
            value={getStr(values, 'district')}
            onChange={(e) => setField('district', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      </div>

      <PanelGuidanceBox message={dict.fields.landownerStep2Note} />
    </div>
  );
}

export function LandownerStep3Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  return (
    <div className="space-y-8">
      <PanelField
        label={dict.fields.registrationGoals}
        required
        errorKey={errors.registrationGoals}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(LANDOWNER_GOAL_IDS, dict.options.landownerGoals)}
          selectedValues={getArr(values, 'registrationGoals')}
          onChange={(next) => setField('registrationGoals', next)}
        />
      </PanelField>

      <PanelField
        label={dict.fields.cooperationTypes}
        required
        errorKey={errors.cooperationTypes}
        validationDict={dict.validation}
      >
        <PanelMultiSelect
          options={toOptions(
            LANDOWNER_COOPERATION_IDS,
            dict.options.landownerCooperations
          )}
          selectedValues={getArr(values, 'cooperationTypes')}
          onChange={(next) => setField('cooperationTypes', next)}
        />
      </PanelField>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          id="lnd-estVal"
          label={dict.fields.estimatedValue}
          optionalLabel={dict.common.optionalTag}
          validationDict={dict.validation}
        >
          <input
            id="lnd-estVal"
            type="text"
            value={getStr(values, 'estimatedValue')}
            onChange={(e) => setField('estimatedValue', e.target.value)}
            className={cn(PANEL_INPUT_CLASS, 'tabular-nums')}
          />
        </PanelField>

        <PanelField
          id="lnd-salePrice"
          label={dict.fields.proposedSalePrice}
          optionalLabel={dict.common.optionalTag}
          validationDict={dict.validation}
        >
          <input
            id="lnd-salePrice"
            type="text"
            value={getStr(values, 'proposedSalePrice')}
            onChange={(e) => setField('proposedSalePrice', e.target.value)}
            className={cn(PANEL_INPUT_CLASS, 'tabular-nums')}
          />
        </PanelField>

        <PanelField
          id="lnd-rentAmt"
          label={dict.fields.expectedRentAmount}
          optionalLabel={dict.common.optionalTag}
          validationDict={dict.validation}
        >
          <input
            id="lnd-rentAmt"
            type="text"
            value={getStr(values, 'expectedRentAmount')}
            onChange={(e) => setField('expectedRentAmount', e.target.value)}
            className={cn(PANEL_INPUT_CLASS, 'tabular-nums')}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-6 desktop:grid-cols-2">
        <PanelField
          label={dict.fields.financialNegotiation}
          required
          errorKey={errors.financialNegotiation}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(NEGOTIATION_IDS, dict.options.negotiations)}
            value={getStr(values, 'financialNegotiation')}
            onChange={(v) => setField('financialNegotiation', v)}
            columns={3}
          />
        </PanelField>

        <PanelField
          id="lnd-ownershipStatus"
          label={dict.fields.ownershipStatus}
          required
          errorKey={errors.ownershipStatus}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-ownershipStatus"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              OWNERSHIP_STATUS_IDS,
              dict.options.ownershipStatuses
            )}
            value={getStr(values, 'ownershipStatus')}
            onChange={(v) => setField('ownershipStatus', v)}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-5 desktop:grid-cols-3">
        <PanelField
          label={dict.fields.hasPriorOffers}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasPriorOffers') || 'no'}
            onChange={(v) => setField('hasPriorOffers', v)}
            columns={2}
          />
        </PanelField>

        <PanelField
          label={dict.fields.hasJointBuildExperience}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasJointBuildExperience') || 'no'}
            onChange={(v) => setField('hasJointBuildExperience', v)}
            columns={2}
          />
        </PanelField>

        <PanelField
          label={dict.fields.hasCurrentAdvisor}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(YES_NO_IDS, dict.options.yesNo)}
            value={getStr(values, 'hasCurrentAdvisor') || 'no'}
            onChange={(v) => setField('hasCurrentAdvisor', v)}
            columns={2}
          />
        </PanelField>
      </div>

      <div className="grid grid-cols-1 gap-6 desktop:grid-cols-2">
        <PanelField
          label={dict.fields.siteVisitAvailable}
          required
          errorKey={errors.siteVisitAvailable}
          validationDict={dict.validation}
        >
          <PanelRadioGroup
            options={toOptions(
              VISIT_AVAILABILITY_IDS,
              dict.options.visitAvailability
            )}
            value={getStr(values, 'siteVisitAvailable')}
            onChange={(v) => setField('siteVisitAvailable', v)}
            columns={3}
          />
        </PanelField>

        <PanelField
          id="lnd-contactMethod"
          label={dict.fields.preferredContactMethod}
          required
          errorKey={errors.preferredContactMethod}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="lnd-contactMethod"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              CONTACT_METHOD_IDS,
              dict.options.contactMethods
            )}
            value={getStr(values, 'preferredContactMethod')}
            onChange={(v) => setField('preferredContactMethod', v)}
          />
        </PanelField>
      </div>

      <PanelField
        id="lnd-notes"
        label={dict.fields.additionalNotes}
        optionalLabel={dict.common.optionalTag}
        validationDict={dict.validation}
      >
        <textarea
          id="lnd-notes"
          value={getStr(values, 'additionalNotes')}
          onChange={(e) => setField('additionalNotes', e.target.value)}
          placeholder={dict.fields.additionalNotesPlaceholder}
          className={PANEL_TEXTAREA_CLASS}
        />
      </PanelField>

      <PanelGuidanceBox message={dict.fields.landownerStep3Note} />
    </div>
  );
}
