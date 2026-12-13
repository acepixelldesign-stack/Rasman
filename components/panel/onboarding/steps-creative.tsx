'use client';

import {
  DESIGNER_DEGREE_IDS,
  DESIGNER_EXPERIENCE_IDS,
  DESIGNER_PROFICIENCY_IDS,
  DESIGNER_PROJECT_COUNT_IDS,
  DESIGNER_SPECIALTY_IDS,
  DESIGNER_TITLE_IDS,
  DESIGNER_WORK_STATUS_IDS,
  LEGAL_ENTITY_TYPE_IDS,
  SOFTWARE_IDS,
  STUDENT_DEGREE_IDS,
  STUDENT_PROFICIENCY_IDS,
  STUDENT_SKILL_NEED_IDS,
  STUDENT_SPECIALTY_INTEREST_IDS,
  STUDENT_VISIT_INTEREST_IDS,
  STUDENT_VISIT_LOCATION_IDS,
  STUDENT_VISIT_TOPIC_IDS,
  VISITOR_INTEREST_IDS,
  VISITOR_INTEREST_MAX,
  VISITOR_MOTIVATION_IDS,
  VISITOR_PROFESSION_IDS,
  type EntityType,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  normalizeDigits,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  PANEL_INPUT_CLASS,
  PanelField,
  PanelMultiSelect,
  PanelRadioGroup,
  PanelSelect,
  PanelSoftwareProficiencyList,
  type ChoiceOption,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

export interface StepRendererProps {
  readonly values: Record<string, unknown>;
  readonly setField: (key: string, value: unknown) => void;
  readonly errors: Readonly<Record<string, ValidationErrorKey>>;
  readonly dict: PanelDictionary;
  readonly hideIdentityFullName?: boolean;
}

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

function getRec(
  values: Record<string, unknown>,
  key: string
): Record<string, string> {
  const v = values[key];
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, string>)
    : {};
}

/* ============================================================================
   A) STUDENT — STEP 1 & STEP 2
   ============================================================================ */

export function StudentStep1Fields({
  values,
  setField,
  errors,
  dict,
  hideIdentityFullName = false,
}: StepRendererProps) {
  const softwares = getArr(values, 'softwares');
  const proficiency = getRec(values, 'softwareProficiency');

  const handleSoftwaresChange = (next: string[]) => {
    setField('softwares', next);
    // Prune proficiency entries for deselected software
    const nextProf: Record<string, string> = {};
    for (const sw of next) {
      if (proficiency[sw]) {
        nextProf[sw] = proficiency[sw];
      }
    }
    setField('softwareProficiency', nextProf);
  };

  return (
    <div className="space-y-8">
      {!hideIdentityFullName ? (
        <PanelField
          id="stu-fullName"
          label={dict.fields.fullName}
          required
          errorKey={errors.fullName}
          validationDict={dict.validation}
        >
          <input
            id="stu-fullName"
            type="text"
            value={getStr(values, 'fullName')}
            onChange={(e) => setField('fullName', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      ) : null}

      <div className="flex flex-col gap-6">
        <PanelField
          id="stu-university"
          label={dict.fields.university}
          required
          errorKey={errors.university}
          validationDict={dict.validation}
        >
          <input
            id="stu-university"
            type="text"
            value={getStr(values, 'university')}
            onChange={(e) => setField('university', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="stu-major"
          label={dict.fields.major}
          required
          errorKey={errors.major}
          validationDict={dict.validation}
        >
          <input
            id="stu-major"
            type="text"
            value={getStr(values, 'major')}
            onChange={(e) => setField('major', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="stu-degree"
          label={dict.fields.degree}
          required
          errorKey={errors.degree}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="stu-degree"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(STUDENT_DEGREE_IDS, dict.options.studentDegrees)}
            value={getStr(values, 'degree')}
            onChange={(v) => setField('degree', v)}
          />
        </PanelField>

        <PanelField
          id="stu-term"
          label={dict.fields.academicTerm}
          required
          errorKey={errors.academicTerm}
          validationDict={dict.validation}
        >
          <input
            id="stu-term"
            type="text"
            value={getStr(values, 'academicTerm')}
            onChange={(e) => setField('academicTerm', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      </div>

      <PanelMultiSelect
        accordionId="stu-softwares"
        title={dict.fields.softwares}
        optionalLabel={dict.common.optionalTag}
        errorKey={errors.softwares}
        validationDict={dict.validation}
        options={toOptions(SOFTWARE_IDS, dict.options.softwares)}
        selectedValues={softwares}
        onChange={handleSoftwaresChange}
        extraContent={
          softwares.includes('other') ? (
            <PanelField
              id="stu-software-other"
              label={dict.fields.otherSpecifyPlaceholder}
              validationDict={dict.validation}
            >
              <input
                id="stu-software-other"
                type="text"
                value={getStr(values, 'softwareOther')}
                onChange={(e) => setField('softwareOther', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>
          ) : null
        }
      />

      {softwares.length > 0 ? (
        <PanelField
          label={dict.fields.softwareProficiency}
          required
          validationDict={dict.validation}
        >
          <PanelSoftwareProficiencyList
            selectedSoftwares={softwares}
            softwareLabels={dict.options.softwares}
            levels={STUDENT_PROFICIENCY_IDS}
            levelLabels={dict.options.studentProficiency}
            values={proficiency}
            onChange={(sw, lvl) =>
              setField('softwareProficiency', { ...proficiency, [sw]: lvl })
            }
            errors={errors}
            validationDict={dict.validation}
          />
        </PanelField>
      ) : null}
    </div>
  );
}

export function StudentStep2Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const skillNeeds = getArr(values, 'skillNeeds');
  const visitInterest = getStr(values, 'visitInterest');
  const showVisitConditional =
    visitInterest !== '' && visitInterest !== 'notInterested';

  return (
    <div className="space-y-8">
      <PanelMultiSelect
        accordionId="stu-skillNeeds"
        title={dict.fields.skillNeeds}
        optionalLabel={dict.common.optionalTag}
        errorKey={errors.skillNeeds}
        validationDict={dict.validation}
        options={toOptions(
          STUDENT_SKILL_NEED_IDS,
          dict.options.studentSkillNeeds
        )}
        selectedValues={skillNeeds}
        onChange={(next) => setField('skillNeeds', next)}
        extraContent={
          skillNeeds.includes('other') ? (
            <PanelField
              id="stu-skillNeed-other"
              label={dict.fields.otherSpecifyPlaceholder}
              validationDict={dict.validation}
            >
              <input
                id="stu-skillNeed-other"
                type="text"
                value={getStr(values, 'skillNeedOther')}
                onChange={(e) => setField('skillNeedOther', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>
          ) : null
        }
      />

      <PanelField
        label={dict.fields.visitInterest}
        required
        errorKey={errors.visitInterest}
        validationDict={dict.validation}
      >
        <PanelRadioGroup
          options={toOptions(
            STUDENT_VISIT_INTEREST_IDS,
            dict.options.studentVisitInterests
          )}
          value={visitInterest}
          onChange={(v) => setField('visitInterest', v)}
          columns={3}
        />
      </PanelField>

      {showVisitConditional ? (
        <div className="space-y-6 border-t border-[var(--grid-line)] pt-6">
          <PanelMultiSelect
            accordionId="stu-visitTopics"
            title={dict.fields.visitTopics}
            required
            errorKey={errors.visitTopics}
            validationDict={dict.validation}
            options={toOptions(
              STUDENT_VISIT_TOPIC_IDS,
              dict.options.studentVisitTopics
            )}
            selectedValues={getArr(values, 'visitTopics')}
            onChange={(next) => setField('visitTopics', next)}
          />

          <PanelMultiSelect
            accordionId="stu-visitLocations"
            title={dict.fields.visitLocations}
            required
            errorKey={errors.visitLocations}
            validationDict={dict.validation}
            options={toOptions(
              STUDENT_VISIT_LOCATION_IDS,
              dict.options.studentVisitLocations
            )}
            selectedValues={getArr(values, 'visitLocations')}
            onChange={(next) => setField('visitLocations', next)}
          />
        </div>
      ) : null}

      <PanelMultiSelect
        accordionId="stu-specialtyInterests"
        title={dict.fields.specialtyInterests}
        optionalLabel={dict.common.optionalTag}
        errorKey={errors.specialtyInterests}
        validationDict={dict.validation}
        options={toOptions(
          STUDENT_SPECIALTY_INTEREST_IDS,
          dict.options.studentSpecialtyInterests
        )}
        selectedValues={getArr(values, 'specialtyInterests')}
        onChange={(next) => setField('specialtyInterests', next)}
      />
    </div>
  );
}

/* ============================================================================
   B) DESIGNER — STEP 1 & STEP 2
   ============================================================================ */

export function DesignerStep1Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const entityType = (getStr(values, 'entityType') || 'individual') as EntityType;

  return (
    <div className="space-y-8">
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

      {entityType === 'individual' ? (
        <div className="space-y-6">
          <PanelField
            id="des-fullName"
            label={dict.fields.fullName}
            required
            errorKey={errors.fullName}
            validationDict={dict.validation}
          >
            <input
              id="des-fullName"
              type="text"
              value={getStr(values, 'fullName')}
              onChange={(e) => setField('fullName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="des-field"
            label={dict.fields.fieldSpecialty}
            required
            errorKey={errors.fieldSpecialty}
            validationDict={dict.validation}
          >
            <input
              id="des-field"
              type="text"
              value={getStr(values, 'fieldSpecialty')}
              onChange={(e) => setField('fieldSpecialty', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="des-title"
            label={dict.fields.professionalTitle}
            required
            errorKey={errors.professionalTitle}
            validationDict={dict.validation}
          >
            <PanelSelect
              id="des-title"
              placeholder={dict.common.selectPlaceholder}
              options={toOptions(DESIGNER_TITLE_IDS, dict.options.designerTitles)}
              value={getStr(values, 'professionalTitle')}
              onChange={(v) => setField('professionalTitle', v)}
            />
          </PanelField>

          <PanelField
            id="des-degree"
            label={dict.fields.degree}
            required
            errorKey={errors.degree}
            validationDict={dict.validation}
          >
            <PanelSelect
              id="des-degree"
              placeholder={dict.common.selectPlaceholder}
              options={toOptions(DESIGNER_DEGREE_IDS, dict.options.designerDegrees)}
              value={getStr(values, 'degree')}
              onChange={(v) => setField('degree', v)}
            />
          </PanelField>

          <PanelField
            id="des-exp"
            label={dict.fields.experienceYears}
            required
            errorKey={errors.experienceYears}
            validationDict={dict.validation}
          >
            <PanelSelect
              id="des-exp"
              placeholder={dict.common.selectPlaceholder}
              options={toOptions(
                DESIGNER_EXPERIENCE_IDS,
                dict.options.designerExperience
              )}
              value={getStr(values, 'experienceYears')}
              onChange={(v) => setField('experienceYears', v)}
            />
          </PanelField>

          <PanelField
            id="des-workStatus"
            label={dict.fields.workStatus}
            required
            errorKey={errors.workStatus}
            validationDict={dict.validation}
          >
            <PanelSelect
              id="des-workStatus"
              placeholder={dict.common.selectPlaceholder}
              options={toOptions(
                DESIGNER_WORK_STATUS_IDS,
                dict.options.designerWorkStatus
              )}
              value={getStr(values, 'workStatus')}
              onChange={(v) => setField('workStatus', v)}
            />
          </PanelField>
        </div>
      ) : (
        <div className="space-y-6">
          <PanelField
            id="des-companyName"
            label={dict.fields.companyName}
            required
            errorKey={errors.companyName}
            validationDict={dict.validation}
          >
            <input
              id="des-companyName"
              type="text"
              value={getStr(values, 'companyName')}
              onChange={(e) => setField('companyName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="des-nationalId"
            label={dict.fields.nationalId}
            required
            errorKey={errors.nationalId}
            validationDict={dict.validation}
          >
            <input
              id="des-nationalId"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={getStr(values, 'nationalId')}
              onChange={(e) =>
                setField('nationalId', normalizeDigits(e.target.value))
              }
              className={cn(
                PANEL_INPUT_CLASS,
                'bidi-isolate text-start tabular-nums'
              )}
            />
          </PanelField>

          <PanelField
            id="des-legalType"
            label={dict.fields.legalEntityType}
            required
            errorKey={errors.legalEntityType}
            validationDict={dict.validation}
          >
            <PanelSelect
              id="des-legalType"
              placeholder={dict.common.selectPlaceholder}
              options={toOptions(
                LEGAL_ENTITY_TYPE_IDS,
                dict.options.legalEntityTypes
              )}
              value={getStr(values, 'legalEntityType')}
              onChange={(v) => setField('legalEntityType', v)}
            />
          </PanelField>

          <PanelField
            id="des-activityDomain"
            label={dict.fields.activityDomain}
            required
            errorKey={errors.activityDomain}
            validationDict={dict.validation}
          >
            <input
              id="des-activityDomain"
              type="text"
              value={getStr(values, 'activityDomain')}
              onChange={(e) => setField('activityDomain', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>

          <PanelField
            id="des-repName"
            label={dict.fields.representativeName}
            required
            errorKey={errors.representativeName}
            validationDict={dict.validation}
          >
            <input
              id="des-repName"
              type="text"
              value={getStr(values, 'representativeName')}
              onChange={(e) => setField('representativeName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>
        </div>
      )}
    </div>
  );
}

export function DesignerStep2Fields({
  values,
  setField,
  errors,
  dict,
}: StepRendererProps) {
  const softwares = getArr(values, 'softwares');
  const proficiency = getRec(values, 'softwareProficiency');

  const handleSoftwaresChange = (next: string[]) => {
    setField('softwares', next);
    const nextProf: Record<string, string> = {};
    for (const sw of next) {
      if (proficiency[sw]) {
        nextProf[sw] = proficiency[sw];
      }
    }
    setField('softwareProficiency', nextProf);
  };

  return (
    <div className="space-y-8">
      <PanelMultiSelect
        accordionId="des-softwares"
        title={dict.fields.softwares}
        required
        errorKey={errors.softwares}
        validationDict={dict.validation}
        options={toOptions(SOFTWARE_IDS, dict.options.softwares)}
        selectedValues={softwares}
        onChange={handleSoftwaresChange}
        extraContent={
          softwares.includes('other') ? (
            <PanelField
              id="des-software-other"
              label={dict.fields.otherSpecifyPlaceholder}
              validationDict={dict.validation}
            >
              <input
                id="des-software-other"
                type="text"
                value={getStr(values, 'softwareOther')}
                onChange={(e) => setField('softwareOther', e.target.value)}
                className={PANEL_INPUT_CLASS}
              />
            </PanelField>
          ) : null
        }
      />

      {softwares.length > 0 ? (
        <PanelField
          label={dict.fields.softwareProficiency}
          required
          validationDict={dict.validation}
        >
          <PanelSoftwareProficiencyList
            selectedSoftwares={softwares}
            softwareLabels={dict.options.softwares}
            levels={DESIGNER_PROFICIENCY_IDS}
            levelLabels={dict.options.designerProficiency}
            values={proficiency}
            onChange={(sw, lvl) =>
              setField('softwareProficiency', { ...proficiency, [sw]: lvl })
            }
            errors={errors}
            validationDict={dict.validation}
          />
        </PanelField>
      ) : null}

      <PanelMultiSelect
        accordionId="des-specialties"
        title={dict.fields.designerSpecialties}
        required
        errorKey={errors.specialties}
        validationDict={dict.validation}
        options={toOptions(
          DESIGNER_SPECIALTY_IDS,
          dict.options.designerSpecialties
        )}
        selectedValues={getArr(values, 'specialties')}
        onChange={(next) => setField('specialties', next)}
      />

      <div className="flex flex-col gap-6">
        <PanelField
          id="des-portfolio"
          label={dict.fields.portfolioUrl}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.portfolioUrl}
          validationDict={dict.validation}
        >
          <input
            id="des-portfolio"
            type="url"
            dir="ltr"
            value={getStr(values, 'portfolioUrl')}
            onChange={(e) => setField('portfolioUrl', e.target.value)}
            placeholder="https://behance.net/username"
            className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start')}
          />
        </PanelField>

        <PanelField
          id="des-website"
          label={dict.fields.websiteUrl}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.websiteUrl}
          validationDict={dict.validation}
        >
          <input
            id="des-website"
            type="url"
            dir="ltr"
            value={getStr(values, 'websiteUrl')}
            onChange={(e) => setField('websiteUrl', e.target.value)}
            placeholder="https://studio.com"
            className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start')}
          />
        </PanelField>
      </div>

      <PanelField
        id="des-projectCount"
        label={dict.fields.projectCount}
        required
        errorKey={errors.projectCount}
        validationDict={dict.validation}
      >
        <PanelSelect
          id="des-projectCount"
          placeholder={dict.common.selectPlaceholder}
          options={toOptions(
            DESIGNER_PROJECT_COUNT_IDS,
            dict.options.designerProjectCounts
          )}
          value={getStr(values, 'projectCount')}
          onChange={(v) => setField('projectCount', v)}
        />
      </PanelField>
    </div>
  );
}

/* ============================================================================
   C) VISITOR — STEP 1 (MAX 5 ARCHITECTURE INTERESTS WITH LIVE COUNTER)
   ============================================================================ */

export function VisitorStep1Fields({
  values,
  setField,
  errors,
  dict,
  hideIdentityFullName = false,
}: StepRendererProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6">
        {!hideIdentityFullName ? (
          <PanelField
            id="vis-fullName"
            label={dict.fields.fullName}
            required
            errorKey={errors.fullName}
            validationDict={dict.validation}
          >
            <input
              id="vis-fullName"
              type="text"
              value={getStr(values, 'fullName')}
              onChange={(e) => setField('fullName', e.target.value)}
              className={PANEL_INPUT_CLASS}
            />
          </PanelField>
        ) : null}

        <PanelField
          id="vis-profession"
          label={dict.fields.visitorProfession}
          required
          errorKey={errors.profession}
          validationDict={dict.validation}
        >
          <PanelSelect
            id="vis-profession"
            placeholder={dict.common.selectPlaceholder}
            options={toOptions(
              VISITOR_PROFESSION_IDS,
              dict.options.visitorProfessions
            )}
            value={getStr(values, 'profession')}
            onChange={(v) => setField('profession', v)}
          />
        </PanelField>

        <PanelField
          id="vis-study"
          label={dict.fields.studyField}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.studyField}
          validationDict={dict.validation}
        >
          <input
            id="vis-study"
            type="text"
            value={getStr(values, 'studyField')}
            onChange={(e) => setField('studyField', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>

        <PanelField
          id="vis-degree"
          label={dict.fields.lastDegree}
          optionalLabel={dict.common.optionalTag}
          errorKey={errors.lastDegree}
          validationDict={dict.validation}
        >
          <input
            id="vis-degree"
            type="text"
            value={getStr(values, 'lastDegree')}
            onChange={(e) => setField('lastDegree', e.target.value)}
            className={PANEL_INPUT_CLASS}
          />
        </PanelField>
      </div>

      <PanelMultiSelect
        accordionId="vis-interests"
        title={dict.fields.visitorInterests}
        required
        errorKey={errors.architectureInterests}
        validationDict={dict.validation}
        options={toOptions(
          VISITOR_INTEREST_IDS,
          dict.options.visitorInterests
        )}
        selectedValues={getArr(values, 'architectureInterests')}
        onChange={(next) => setField('architectureInterests', next)}
        maxSelections={VISITOR_INTEREST_MAX}
        selectedCountLabel={dict.common.selectedCount}
        maxLimitPrefix={dict.common.maxLimitPrefix}
      />

      <PanelMultiSelect
        accordionId="vis-motivations"
        title={dict.fields.visitorMotivations}
        required
        errorKey={errors.motivations}
        validationDict={dict.validation}
        options={toOptions(
          VISITOR_MOTIVATION_IDS,
          dict.options.visitorMotivations
        )}
        selectedValues={getArr(values, 'motivations')}
        onChange={(next) => setField('motivations', next)}
      />
    </div>
  );
}
