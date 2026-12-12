import { z } from 'zod';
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
  DEED_TYPE_IDS,
  DESIGNER_DEGREE_IDS,
  DESIGNER_EXPERIENCE_IDS,
  DESIGNER_PROFICIENCY_IDS,
  DESIGNER_PROJECT_COUNT_IDS,
  DESIGNER_SPECIALTY_IDS,
  DESIGNER_TITLE_IDS,
  DESIGNER_WORK_STATUS_IDS,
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
  LEGAL_ENTITY_TYPE_IDS,
  NEGOTIATION_IDS,
  OUTSIDE_CITY_IDS,
  OWNERSHIP_STATUS_IDS,
  PERMIT_STATUS_IDS,
  SOFTWARE_IDS,
  STUDENT_DEGREE_IDS,
  STUDENT_PROFICIENCY_IDS,
  STUDENT_SKILL_NEED_IDS,
  STUDENT_SPECIALTY_INTEREST_IDS,
  STUDENT_VISIT_INTEREST_IDS,
  STUDENT_VISIT_LOCATION_IDS,
  STUDENT_VISIT_TOPIC_IDS,
  URBAN_TEXTURE_IDS,
  UTILITY_IDS,
  VISITOR_INTEREST_IDS,
  VISITOR_INTEREST_MAX,
  VISITOR_MOTIVATION_IDS,
  VISITOR_PROFESSION_IDS,
  VISIT_AVAILABILITY_IDS,
  YES_NO_IDS,
  type PanelRoleId,
} from '@/lib/panel/config/roles';

/* ============================================================================
   VALIDATION ERROR KEYS (MAPPED TO BILINGUAL DICTIONARY IN UI)
   ============================================================================ */

export type ValidationErrorKey =
  | 'required'
  | 'invalidPhone'
  | 'invalidEmail'
  | 'invalidOtp'
  | 'invalidUrl'
  | 'invalidNumber'
  | 'selectAtLeastOne'
  | 'maxFiveInterests'
  | 'proficiencyRequired'
  | 'invalidNationalId'
  | 'invalidPostalCode';

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/**
 * Normalizes Persian (۰-۹) and Arabic-Indic (٠-٩) digits and decimal/thousands
 * separators to ASCII equivalents so numeric and phone/OTP inputs work seamlessly
 * under any keyboard layout.
 */
export function normalizeDigits(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const pIdx = PERSIAN_DIGITS.indexOf(ch);
    if (pIdx !== -1) {
      out += String(pIdx);
      continue;
    }
    const aIdx = ARABIC_DIGITS.indexOf(ch);
    if (aIdx !== -1) {
      out += String(aIdx);
      continue;
    }
    if (ch === '٫') {
      out += '.';
      continue;
    }
    if (ch === '٬' || ch === '،') {
      out += ',';
      continue;
    }
    out += ch;
  }
  return out;
}

const optionalEmail = z
  .string()
  .trim()
  .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: 'invalidEmail',
  });

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === '' ||
      /^(https?:\/\/)?[\w-]+(\.[\w-]+)+([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?$/.test(
        val
      ),
    { message: 'invalidUrl' }
  );

const positiveNumberString = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .refine((val) => val.length > 0, 'required')
  .refine((val) => {
    const normalized = val.replace(/[,\s]/g, '');
    const num = Number(normalized);
    return Number.isFinite(num) && num > 0;
  }, 'invalidNumber');

const optionalNumberString = z
  .string()
  .trim()
  .transform(normalizeDigits)
  .refine((val) => {
    if (val === '') return true;
    const normalized = val.replace(/[,\s]/g, '');
    const num = Number(normalized);
    return Number.isFinite(num) && num >= 0;
  }, 'invalidNumber');

/* ============================================================================
   AUTH SCHEMAS
   ============================================================================ */

export const authPhoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: 'invalidPhone' }
    ),
});

export const authEmailSchema = z.object({
  email: z.string().trim().min(1, 'required').email('invalidEmail'),
});

export const authOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^\d{5}$/, 'invalidOtp')),
});

/* ============================================================================
   SHARED COMMERCIAL IDENTITY SCHEMA (CLIENT / INVESTOR / LANDOWNER STEP 1)
   ============================================================================ */

export const commercialIdentitySchema = z
  .object({
    entityType: z.enum(['individual', 'legal'], { message: 'required' }),
    fullName: z.string().trim().min(2, 'required'),
    phone: z
      .string()
      .trim()
      .transform(normalizeDigits)
      .refine(
        (val) => {
          const digits = val.replace(/\D/g, '');
          return digits.length >= 10 && digits.length <= 15;
        },
        { message: 'invalidPhone' }
      ),
    email: optionalEmail,
    province: z.string().trim().min(1, 'required'),
    city: z.string().trim().min(1, 'required'),
    companyName: z.string().trim().optional().default(''),
    nationalId: z
      .string()
      .trim()
      .transform(normalizeDigits)
      .optional()
      .default(''),
    representativeName: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.entityType === 'legal') {
      if (!data.companyName || data.companyName.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'required',
        });
      }
      if (!data.nationalId || data.nationalId.replace(/\D/g, '').length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nationalId'],
          message: 'invalidNationalId',
        });
      }
      if (
        !data.representativeName ||
        data.representativeName.trim().length < 2
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['representativeName'],
          message: 'required',
        });
      }
    }
  });

export type CommercialIdentityData = z.infer<typeof commercialIdentitySchema>;

/* ============================================================================
   A) STUDENT SCHEMAS (2 STEPS)
   ============================================================================ */

export const studentStep1Schema = z
  .object({
    fullName: z.string().trim().min(2, 'required'),
    university: z.string().trim().min(2, 'required'),
    major: z.string().trim().min(2, 'required'),
    degree: z.enum(STUDENT_DEGREE_IDS, { message: 'required' }),
    academicTerm: z.string().trim().min(1, 'required'),
    softwares: z.array(z.enum(SOFTWARE_IDS)).default([]),
    softwareOther: z.string().trim().optional().default(''),
    softwareProficiency: z
      .record(z.string(), z.enum(STUDENT_PROFICIENCY_IDS))
      .default({}),
  })
  .superRefine((data, ctx) => {
    for (const sw of data.softwares) {
      if (!data.softwareProficiency[sw]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['softwareProficiency', sw],
          message: 'proficiencyRequired',
        });
      }
    }
  });

export const studentStep2Schema = z
  .object({
    skillNeeds: z.array(z.enum(STUDENT_SKILL_NEED_IDS)).default([]),
    skillNeedOther: z.string().trim().optional().default(''),
    visitInterest: z.enum(STUDENT_VISIT_INTEREST_IDS, { message: 'required' }),
    visitTopics: z.array(z.enum(STUDENT_VISIT_TOPIC_IDS)).default([]),
    visitLocations: z.array(z.enum(STUDENT_VISIT_LOCATION_IDS)).default([]),
    specialtyInterests: z
      .array(z.enum(STUDENT_SPECIALTY_INTEREST_IDS))
      .default([]),
  })
  .superRefine((data, ctx) => {
    if (data.visitInterest !== 'notInterested') {
      if (data.visitTopics.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['visitTopics'],
          message: 'selectAtLeastOne',
        });
      }
      if (data.visitLocations.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['visitLocations'],
          message: 'selectAtLeastOne',
        });
      }
    }
  });

export type StudentStep1Data = z.infer<typeof studentStep1Schema>;
export type StudentStep2Data = z.infer<typeof studentStep2Schema>;
export interface StudentFormData extends StudentStep1Data, StudentStep2Data {}

/* ============================================================================
   B) DESIGNER SCHEMAS (2 STEPS)
   ============================================================================ */

export const designerStep1Schema = z
  .object({
    entityType: z.enum(['individual', 'legal'], { message: 'required' }),
    // Individual fields
    fullName: z.string().trim().optional().default(''),
    professionalTitle: z
      .union([z.enum(DESIGNER_TITLE_IDS), z.literal('')])
      .optional()
      .default(''),
    fieldSpecialty: z.string().trim().optional().default(''),
    degree: z
      .union([z.enum(DESIGNER_DEGREE_IDS), z.literal('')])
      .optional()
      .default(''),
    experienceYears: z
      .union([z.enum(DESIGNER_EXPERIENCE_IDS), z.literal('')])
      .optional()
      .default(''),
    workStatus: z
      .union([z.enum(DESIGNER_WORK_STATUS_IDS), z.literal('')])
      .optional()
      .default(''),
    // Legal fields
    companyName: z.string().trim().optional().default(''),
    legalEntityType: z
      .union([z.enum(LEGAL_ENTITY_TYPE_IDS), z.literal('')])
      .optional()
      .default(''),
    nationalId: z
      .string()
      .trim()
      .transform(normalizeDigits)
      .optional()
      .default(''),
    activityDomain: z.string().trim().optional().default(''),
    representativeName: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.entityType === 'individual') {
      if (!data.fullName || data.fullName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fullName'],
          message: 'required',
        });
      }
      if (!data.professionalTitle) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['professionalTitle'],
          message: 'required',
        });
      }
      if (!data.fieldSpecialty || data.fieldSpecialty.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fieldSpecialty'],
          message: 'required',
        });
      }
      if (!data.degree) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['degree'],
          message: 'required',
        });
      }
      if (!data.experienceYears) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['experienceYears'],
          message: 'required',
        });
      }
      if (!data.workStatus) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['workStatus'],
          message: 'required',
        });
      }
    } else {
      if (!data.companyName || data.companyName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['companyName'],
          message: 'required',
        });
      }
      if (!data.legalEntityType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['legalEntityType'],
          message: 'required',
        });
      }
      if (!data.nationalId || data.nationalId.replace(/\D/g, '').length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['nationalId'],
          message: 'invalidNationalId',
        });
      }
      if (!data.activityDomain || data.activityDomain.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['activityDomain'],
          message: 'required',
        });
      }
      if (!data.representativeName || data.representativeName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['representativeName'],
          message: 'required',
        });
      }
    }
  });

export const designerStep2Schema = z
  .object({
    softwares: z.array(z.enum(SOFTWARE_IDS)).min(1, 'selectAtLeastOne'),
    softwareOther: z.string().trim().optional().default(''),
    softwareProficiency: z
      .record(z.string(), z.enum(DESIGNER_PROFICIENCY_IDS))
      .default({}),
    specialties: z
      .array(z.enum(DESIGNER_SPECIALTY_IDS))
      .min(1, 'selectAtLeastOne'),
    portfolioUrl: optionalUrl,
    websiteUrl: optionalUrl,
    projectCount: z.enum(DESIGNER_PROJECT_COUNT_IDS, { message: 'required' }),
  })
  .superRefine((data, ctx) => {
    for (const sw of data.softwares) {
      if (!data.softwareProficiency[sw]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['softwareProficiency', sw],
          message: 'proficiencyRequired',
        });
      }
    }
  });

export type DesignerStep1Data = z.infer<typeof designerStep1Schema>;
export type DesignerStep2Data = z.infer<typeof designerStep2Schema>;
export interface DesignerFormData extends DesignerStep1Data, DesignerStep2Data {}

/* ============================================================================
   C) VISITOR SCHEMA (1 STEP — MAX 5 INTERESTS)
   ============================================================================ */

export const visitorStep1Schema = z.object({
  fullName: z.string().trim().min(2, 'required'),
  profession: z.enum(VISITOR_PROFESSION_IDS, { message: 'required' }),
  studyField: z.string().trim().optional().default(''),
  lastDegree: z.string().trim().optional().default(''),
  architectureInterests: z
    .array(z.enum(VISITOR_INTEREST_IDS))
    .min(1, 'selectAtLeastOne')
    .max(VISITOR_INTEREST_MAX, 'maxFiveInterests'),
  motivations: z
    .array(z.enum(VISITOR_MOTIVATION_IDS))
    .min(1, 'selectAtLeastOne'),
});

export type VisitorStep1Data = z.infer<typeof visitorStep1Schema>;
export type VisitorFormData = VisitorStep1Data;

/* ============================================================================
   D) CLIENT SCHEMAS (3 STEPS)
   ============================================================================ */

export const clientStep1Schema = commercialIdentitySchema;

export const clientStep2Schema = z.object({
  projectTypes: z
    .array(z.enum(CLIENT_PROJECT_TYPE_IDS))
    .min(1, 'selectAtLeastOne'),
  projectCountry: z.string().trim().min(1, 'required'),
  projectProvince: z.string().trim().min(1, 'required'),
  projectCity: z.string().trim().min(1, 'required'),
  projectDistrict: z.string().trim().min(1, 'required'),
  siteStatus: z.enum(CLIENT_SITE_STATUS_IDS, { message: 'required' }),
  landAreaSqm: positiveNumberString,
  targetFloorAreaSqm: optionalNumberString,
  targetFloors: optionalNumberString,
  propertyState: z.enum(CLIENT_PROPERTY_STATE_IDS, { message: 'required' }),
  projectStage: z.enum(CLIENT_PROJECT_STAGE_IDS, { message: 'required' }),
});

export const clientStep3Schema = z.object({
  servicesNeeded: z
    .array(z.enum(CLIENT_SERVICE_IDS))
    .min(1, 'selectAtLeastOne'),
  startTimeline: z.enum(CLIENT_START_TIME_IDS, { message: 'required' }),
  collaborationMode: z.enum(CLIENT_COLLABORATION_IDS, { message: 'required' }),
  budgetRange: z.enum(CLIENT_BUDGET_IDS, { message: 'required' }),
  hasPriorArchOrder: z.enum(YES_NO_IDS).default('no'),
  hasCurrentTeam: z.enum(YES_NO_IDS).default('no'),
  documentsStatus: z.enum(DOCS_STATUS_IDS).default('no'),
  additionalNotes: z.string().trim().optional().default(''),
});

export type ClientStep1Data = z.infer<typeof clientStep1Schema>;
export type ClientStep2Data = z.infer<typeof clientStep2Schema>;
export type ClientStep3Data = z.infer<typeof clientStep3Schema>;
export interface ClientFormData
  extends ClientStep1Data,
    ClientStep2Data,
    ClientStep3Data {}

/* ============================================================================
   E) INVESTOR SCHEMAS (3 STEPS)
   ============================================================================ */

export const investorStep1Schema = commercialIdentitySchema;

export const investorStep2Schema = z
  .object({
    sectors: z.array(z.enum(INVESTOR_SECTOR_IDS)).min(1, 'selectAtLeastOne'),
    locationSelected: z.enum(YES_NO_IDS, { message: 'required' }),
    projectCountry: z.string().trim().optional().default(''),
    projectProvince: z.string().trim().optional().default(''),
    projectCity: z.string().trim().optional().default(''),
    projectDistrict: z.string().trim().optional().default(''),
    preferredGeoScopes: z
      .array(z.enum(INVESTOR_GEO_SCOPE_IDS))
      .min(1, 'selectAtLeastOne'),
    urbanTexture: z
      .union([z.enum(URBAN_TEXTURE_IDS), z.literal('')])
      .optional()
      .default(''),
    activityType: z.enum(INVESTOR_ACTIVITY_TYPE_IDS, { message: 'required' }),
    desiredRole: z.enum(INVESTOR_ROLE_IDS, { message: 'required' }),
  })
  .superRefine((data, ctx) => {
    if (data.locationSelected === 'yes') {
      if (!data.projectCountry) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectCountry'],
          message: 'required',
        });
      }
      if (!data.projectProvince) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectProvince'],
          message: 'required',
        });
      }
      if (!data.projectCity) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectCity'],
          message: 'required',
        });
      }
      if (!data.projectDistrict) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['projectDistrict'],
          message: 'required',
        });
      }
    }
  });

export const investorStep3Schema = z
  .object({
    locationSelected: z.enum(YES_NO_IDS).optional().default('no'),
    landAreaSqm: optionalNumberString,
    capitalRange: z.enum(INVESTOR_CAPITAL_RANGE_IDS, { message: 'required' }),
    capitalType: z.enum(INVESTOR_CAPITAL_TYPE_IDS, { message: 'required' }),
    permitActionTaken: z
      .union([z.enum(YES_NO_IDS), z.literal('')])
      .optional()
      .default(''),
    tourismFacilityDecided: z
      .union([z.enum(YES_NO_IDS), z.literal('')])
      .optional()
      .default(''),
    primaryGoals: z.array(z.enum(INVESTOR_GOAL_IDS)).min(1, 'selectAtLeastOne'),
    timeHorizon: z.enum(INVESTOR_HORIZON_IDS, { message: 'required' }),
    hasInvestedBefore: z.enum(YES_NO_IDS).default('no'),
    experienceDomains: z.array(z.enum(INVESTOR_EXP_DOMAIN_IDS)).default([]),
    servicesFromRasman: z
      .array(z.enum(INVESTOR_SERVICE_IDS))
      .min(1, 'selectAtLeastOne'),
    hasSpecificProject: z.enum(YES_NO_IDS).default('no'),
    canPartnerOutsideCity: z.enum(OUTSIDE_CITY_IDS).default('conditional'),
    additionalNotes: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.hasInvestedBefore === 'yes' && data.experienceDomains.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['experienceDomains'],
        message: 'selectAtLeastOne',
      });
    }
  });

export type InvestorStep1Data = z.infer<typeof investorStep1Schema>;
export type InvestorStep2Data = z.infer<typeof investorStep2Schema>;
export type InvestorStep3Data = z.infer<typeof investorStep3Schema>;
export interface InvestorFormData
  extends InvestorStep1Data,
    InvestorStep2Data,
    Omit<InvestorStep3Data, 'locationSelected'> {}

/* ============================================================================
   F) LANDOWNER SCHEMAS (3 STEPS + STAGE-2 LEGAL DOSSIER)
   ============================================================================ */

export const landownerStep1Schema = commercialIdentitySchema;

export const landownerStep2Schema = z
  .object({
    propertyType: z.enum(LANDOWNER_PROPERTY_TYPE_IDS, { message: 'required' }),
    currentLandUse: z.enum(LANDOWNER_LAND_USE_IDS, { message: 'required' }),
    totalLandAreaSqm: positiveNumberString,
    existingBuiltAreaSqm: optionalNumberString,
    existingFloors: optionalNumberString,
    currentState: z.enum(LANDOWNER_CURRENT_STATE_IDS, { message: 'required' }),
    province: z.string().trim().min(1, 'required'),
    city: z.string().trim().min(1, 'required'),
    district: z.string().trim().min(1, 'required'),
    accessType: z.enum(LANDOWNER_ACCESS_IDS, { message: 'required' }),
  })
  .superRefine((data, ctx) => {
    const hasBuilding =
      data.propertyType !== 'vacantLand' &&
      data.propertyType !== 'agriculturalProperty' &&
      data.currentState !== 'barrenLand';
    if (hasBuilding && (!data.existingBuiltAreaSqm || data.existingBuiltAreaSqm.trim() === '')) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['existingBuiltAreaSqm'],
        message: 'required',
      });
    }
  });

export const landownerStep3Schema = z.object({
  registrationGoals: z
    .array(z.enum(LANDOWNER_GOAL_IDS))
    .min(1, 'selectAtLeastOne'),
  cooperationTypes: z
    .array(z.enum(LANDOWNER_COOPERATION_IDS))
    .min(1, 'selectAtLeastOne'),
  estimatedValue: z.string().trim().optional().default(''),
  proposedSalePrice: z.string().trim().optional().default(''),
  expectedRentAmount: z.string().trim().optional().default(''),
  financialNegotiation: z.enum(NEGOTIATION_IDS, { message: 'required' }),
  ownershipStatus: z.enum(OWNERSHIP_STATUS_IDS, { message: 'required' }),
  hasPriorOffers: z.enum(YES_NO_IDS).default('no'),
  hasJointBuildExperience: z.enum(YES_NO_IDS).default('no'),
  hasCurrentAdvisor: z.enum(YES_NO_IDS).default('no'),
  siteVisitAvailable: z.enum(VISIT_AVAILABILITY_IDS, { message: 'required' }),
  preferredContactMethod: z.enum(CONTACT_METHOD_IDS, { message: 'required' }),
  additionalNotes: z.string().trim().optional().default(''),
});

export const landownerLegalDossierSchema = z.object({
  exactAddress: z.string().trim().min(6, 'required'),
  postalCode: z
    .string()
    .trim()
    .transform(normalizeDigits)
    .pipe(z.string().regex(/^\d{10}$/, 'invalidPostalCode')),
  latitude: z.number(),
  longitude: z.number(),
  deedType: z.enum(DEED_TYPE_IDS, { message: 'required' }),
  permitStatus: z.enum(PERMIT_STATUS_IDS, { message: 'required' }),
  hasMortgageOrLien: z.enum(YES_NO_IDS),
  hasLegalDispute: z.enum(YES_NO_IDS),
  utilities: z.array(z.enum(UTILITY_IDS)).min(1, 'selectAtLeastOne'),
  deedFileName: z.string().trim().optional().default(''),
  cadastralMapFileName: z.string().trim().optional().default(''),
  architecturalPlanFileName: z.string().trim().optional().default(''),
});

export type LandownerStep1Data = z.infer<typeof landownerStep1Schema>;
export type LandownerStep2Data = z.infer<typeof landownerStep2Schema>;
export type LandownerStep3Data = z.infer<typeof landownerStep3Schema>;
export type LandownerLegalDossierData = z.infer<
  typeof landownerLegalDossierSchema
>;
export interface LandownerFormData
  extends LandownerStep1Data,
    LandownerStep2Data,
    LandownerStep3Data {}

/* ============================================================================
   MEETING BOOKING SCHEMA (CLIENT / INVESTOR DASHBOARD)
   ============================================================================ */

export const meetingBookingSchema = z.object({
  mode: z.enum(['in_person', 'online'], { message: 'required' }),
  date: z.string().trim().min(1, 'required'),
  timeSlot: z.string().trim().min(1, 'required'),
  topic: z.string().trim().min(3, 'required'),
});

export type MeetingBookingData = z.infer<typeof meetingBookingSchema>;

/* ============================================================================
   HELPER: GET STEP SCHEMA BY ROLE & STEP NUMBER
   ============================================================================ */

export function getStepSchema(role: PanelRoleId, step: number): z.ZodTypeAny {
  switch (role) {
    case 'student':
      return step === 1 ? studentStep1Schema : studentStep2Schema;
    case 'designer':
      return step === 1 ? designerStep1Schema : designerStep2Schema;
    case 'visitor':
      return visitorStep1Schema;
    case 'client':
      return step === 1
        ? clientStep1Schema
        : step === 2
          ? clientStep2Schema
          : clientStep3Schema;
    case 'investor':
      return step === 1
        ? investorStep1Schema
        : step === 2
          ? investorStep2Schema
          : investorStep3Schema;
    case 'landowner':
      return step === 1
        ? landownerStep1Schema
        : step === 2
          ? landownerStep2Schema
          : landownerStep3Schema;
  }
}

export function extractZodFieldErrors(
  error: z.ZodError
): Record<string, ValidationErrorKey> {
  const map: Record<string, ValidationErrorKey> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    if (!map[key]) {
      map[key] = (issue.message as ValidationErrorKey) || 'required';
    }
  }
  return map;
}
