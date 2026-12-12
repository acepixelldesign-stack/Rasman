/**
 * Centralized Panel Roles, Routes, Step Metadata & Option Identifiers
 * Zero hardcoded UI copy — every ID maps directly to lib/panel/dictionaries/panel-dictionary.ts
 */

export type PanelRoleId =
  | 'client'
  | 'landowner'
  | 'investor'
  | 'designer'
  | 'student'
  | 'visitor';

export type EntityType = 'individual' | 'legal';

export type SoftwareProficiencyStudent = 'beginner' | 'intermediate' | 'advanced';
export type SoftwareProficiencyDesigner =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'professional';

export type PanelUiState = 'ideal' | 'loading' | 'empty' | 'partial' | 'error';

export const PANEL_ROUTES = {
  root: '/panel',
  auth: '/panel/auth',
  roleSelect: '/panel/onboarding/role',
  dashboard: '/panel/dashboard',
  onboardingStep: (role: PanelRoleId, step: number): string =>
    `/panel/onboarding/${role}/step-${step}`,
} as const;

export const getOnboardingStepPath = PANEL_ROUTES.onboardingStep;

export const PANEL_STORAGE_KEY = 'rasman.panel.workspace.v1';

export const PANEL_DEMO_ACCOUNTS = {
  existingPhone: '09121111111',
  existingEmail: 'demo@rasman.studio',
  otpCode: '11111',
  otpLength: 5,
  resendSeconds: 60,
} as const;

export interface RoleStepMeta {
  readonly stepNumber: number;
  readonly slug: string;
  readonly key: string;
}

export interface PanelRoleConfig {
  readonly id: PanelRoleId;
  readonly order: number;
  readonly steps: readonly RoleStepMeta[];
  readonly supportsEmailAuth: boolean;
}

export const PANEL_ROLES: readonly PanelRoleConfig[] = [
  {
    id: 'client',
    order: 1,
    supportsEmailAuth: false,
    steps: [
      { stepNumber: 1, slug: 'step-1', key: 'identity' },
      { stepNumber: 2, slug: 'step-2', key: 'projectInfo' },
      { stepNumber: 3, slug: 'step-3', key: 'servicesBudget' },
    ],
  },
  {
    id: 'landowner',
    order: 2,
    supportsEmailAuth: false,
    steps: [
      { stepNumber: 1, slug: 'step-1', key: 'identity' },
      { stepNumber: 2, slug: 'step-2', key: 'propertySpecs' },
      { stepNumber: 3, slug: 'step-3', key: 'goalsFinance' },
    ],
  },
  {
    id: 'investor',
    order: 3,
    supportsEmailAuth: false,
    steps: [
      { stepNumber: 1, slug: 'step-1', key: 'identity' },
      { stepNumber: 2, slug: 'step-2', key: 'sectorParticipation' },
      { stepNumber: 3, slug: 'step-3', key: 'capitalGoalsServices' },
    ],
  },
  {
    id: 'designer',
    order: 4,
    supportsEmailAuth: true,
    steps: [
      { stepNumber: 1, slug: 'step-1', key: 'professionalIdentity' },
      { stepNumber: 2, slug: 'step-2', key: 'skillsPortfolio' },
    ],
  },
  {
    id: 'student',
    order: 5,
    supportsEmailAuth: true,
    steps: [
      { stepNumber: 1, slug: 'step-1', key: 'academicSoftware' },
      { stepNumber: 2, slug: 'step-2', key: 'needsVisitsInterests' },
    ],
  },
  {
    id: 'visitor',
    order: 6,
    supportsEmailAuth: true,
    steps: [{ stepNumber: 1, slug: 'step-1', key: 'generalInterests' }],
  },
] as const;

export const PANEL_ROLE_MAP: Record<PanelRoleId, PanelRoleConfig> = {
  client: PANEL_ROLES[0],
  landowner: PANEL_ROLES[1],
  investor: PANEL_ROLES[2],
  designer: PANEL_ROLES[3],
  student: PANEL_ROLES[4],
  visitor: PANEL_ROLES[5],
};

export function isValidPanelRole(value: string): value is PanelRoleId {
  return value in PANEL_ROLE_MAP;
}

/* ============================================================================
   CENTRALIZED OPTION IDENTIFIERS (ALL 6 QUESTIONNAIRES + STAGE-2 LEGAL FORM)
   ============================================================================ */

export const SOFTWARE_IDS = [
  'autocad',
  'revit',
  'rhino',
  'grasshopper',
  'sketchup',
  '3dsmax',
  'vray',
  'lumion',
  'enscape',
  'photoshop',
  'illustrator',
  'archicad',
  'other',
] as const;
export type SoftwareId = (typeof SOFTWARE_IDS)[number];

export const STUDENT_PROFICIENCY_IDS: readonly SoftwareProficiencyStudent[] = [
  'beginner',
  'intermediate',
  'advanced',
] as const;

export const DESIGNER_PROFICIENCY_IDS: readonly SoftwareProficiencyDesigner[] = [
  'beginner',
  'intermediate',
  'advanced',
  'professional',
] as const;

/* Student Options */
export const STUDENT_DEGREE_IDS = [
  'associate',
  'bachelor',
  'master',
  'phd',
] as const;
export type StudentDegreeId = (typeof STUDENT_DEGREE_IDS)[number];

export const STUDENT_SKILL_NEED_IDS = [
  'designSoftware',
  'bim',
  'architecturalDesign',
  'parametricDesign',
  'aiInArchitecture',
  'sustainableArchitecture',
  'historyTheory',
  'emergingTech',
  'presentationDocs',
  'researchWriting',
  'other',
] as const;
export type StudentSkillNeedId = (typeof STUDENT_SKILL_NEED_IDS)[number];

export const STUDENT_VISIT_INTEREST_IDS = [
  'veryInterested',
  'ifRelevant',
  'notInterested',
] as const;
export type StudentVisitInterestId = (typeof STUDENT_VISIT_INTEREST_IDS)[number];

export const STUDENT_VISIT_TOPIC_IDS = [
  'historicBuildings',
  'contemporaryProjects',
  'constructionSites',
  'factories',
  'researchCenters',
  'exhibitions',
  'sustainableArchitecture',
] as const;
export type StudentVisitTopicId = (typeof STUDENT_VISIT_TOPIC_IDS)[number];

export const STUDENT_VISIT_LOCATION_IDS = [
  'homeCity',
  'otherProvinceCities',
  'otherProvinces',
  'historicRegions',
  'naturalRegions',
  'abroad',
  'noRestriction',
] as const;
export type StudentVisitLocationId = (typeof STUDENT_VISIT_LOCATION_IDS)[number];

export const STUDENT_SPECIALTY_INTEREST_IDS = [
  'archTech',
  'sustainableArch',
  'interiorArch',
  'landscapeArch',
  'urbanArch',
  'historicArch',
  'theoryPhilosophy',
  'artificialIntelligence',
  'parametricDesign',
] as const;
export type StudentSpecialtyInterestId =
  (typeof STUDENT_SPECIALTY_INTEREST_IDS)[number];

/* Designer Options */
export const DESIGNER_TITLE_IDS = [
  'architect',
  'architecturalDesigner',
  'interiorDesigner',
  'landscapeDesigner',
  'urbanDesigner',
  'industrialDesigner',
  'other',
] as const;
export type DesignerTitleId = (typeof DESIGNER_TITLE_IDS)[number];

export const DESIGNER_DEGREE_IDS = [
  'associate',
  'bachelor',
  'master',
  'phd',
  'other',
] as const;
export type DesignerDegreeId = (typeof DESIGNER_DEGREE_IDS)[number];

export const DESIGNER_EXPERIENCE_IDS = [
  'under2',
  '2to5',
  '5to10',
  'over10',
] as const;
export type DesignerExperienceId = (typeof DESIGNER_EXPERIENCE_IDS)[number];

export const DESIGNER_WORK_STATUS_IDS = [
  'freelancer',
  'employed',
  'studioOwner',
  'researcherLecturer',
  'other',
] as const;
export type DesignerWorkStatusId = (typeof DESIGNER_WORK_STATUS_IDS)[number];

export const LEGAL_ENTITY_TYPE_IDS = [
  'private',
  'privateJointStock',
  'llc',
  'nonCommercial',
  'engineeringOffice',
  'other',
] as const;
export type LegalEntityTypeId = (typeof LEGAL_ENTITY_TYPE_IDS)[number];

export const DESIGNER_SPECIALTY_IDS = [
  'architecturalDesign',
  'interiorDesign',
  'landscapeDesign',
  'urbanDesign',
  'residential',
  'commercialOffice',
  'culturalPublic',
  'sustainableDesign',
  'parametricDesign',
  'adaptiveReuse',
  'emergingTech',
  'other',
] as const;
export type DesignerSpecialtyId = (typeof DESIGNER_SPECIALTY_IDS)[number];

export const DESIGNER_PROJECT_COUNT_IDS = [
  'under5',
  '5to10',
  '10to20',
  'over20',
] as const;
export type DesignerProjectCountId =
  (typeof DESIGNER_PROJECT_COUNT_IDS)[number];

/* Visitor Options */
export const VISITOR_PROFESSION_IDS = [
  'schoolStudent',
  'universityStudent',
  'employee',
  'businessOwner',
  'researcher',
  'artDesignPractitioner',
  'architectureEnthusiast',
  'other',
] as const;
export type VisitorProfessionId = (typeof VISITOR_PROFESSION_IDS)[number];

export const VISITOR_INTEREST_MAX = 5;

export const VISITOR_INTEREST_IDS = [
  'historicArch',
  'contemporaryArch',
  'iranianIslamicArch',
  'interiorArch',
  'landscapeArch',
  'urbanArch',
  'sustainableArch',
  'smartArch',
  'conceptualArch',
  'philosophyTheory',
  'visualArts',
  'modelMaking',
  'other',
] as const;
export type VisitorInterestId = (typeof VISITOR_INTEREST_IDS)[number];

export const VISITOR_MOTIVATION_IDS = [
  'expandKnowledge',
  'exploreWorks',
  'browseDesignIdeas',
  'learnHistory',
  'inspiration',
  'exploreTechnology',
  'newsEvents',
  'meetSpecialists',
  'personalResearch',
  'curiosity',
  'other',
] as const;
export type VisitorMotivationId = (typeof VISITOR_MOTIVATION_IDS)[number];

/* Client Options */
export const CLIENT_PROJECT_TYPE_IDS = [
  'residential',
  'villa',
  'commercial',
  'office',
  'culturalEducational',
  'healthcare',
  'industrial',
  'tourismHospitality',
  'sports',
  'mixedUse',
  'renovation',
  'interiorDesign',
  'landscapeDesign',
  'other',
] as const;
export type ClientProjectTypeId = (typeof CLIENT_PROJECT_TYPE_IDS)[number];

export const CLIENT_SITE_STATUS_IDS = [
  'landowner',
  'purchasing',
  'partnershipIntent',
  'companyOwned',
  'undecided',
  'other',
] as const;
export type ClientSiteStatusId = (typeof CLIENT_SITE_STATUS_IDS)[number];

export const CLIENT_PROPERTY_STATE_IDS = [
  'vacantLand',
  'existingBuilding',
  'underConstruction',
  'needsRenovation',
  'other',
] as const;
export type ClientPropertyStateId = (typeof CLIENT_PROPERTY_STATE_IDS)[number];

export const CLIENT_PROJECT_STAGE_IDS = [
  'ideation',
  'initialStudies',
  'designerSelection',
  'architecturalDesign',
  'permitting',
  'executionPrep',
  'execution',
  'renovation',
  'undecided',
] as const;
export type ClientProjectStageId = (typeof CLIENT_PROJECT_STAGE_IDS)[number];

export const CLIENT_SERVICE_IDS = [
  'feasibilityStudies',
  'initialProgramming',
  'architecturalDesign',
  'interiorDesign',
  'landscapeDesign',
  'structuralDesign',
  'mepDesign',
  'visualization3d',
  'constructionDrawings',
  'supervision',
  'projectManagement',
  'fullExecution',
  'renovation',
  'consultation',
  'other',
] as const;
export type ClientServiceId = (typeof CLIENT_SERVICE_IDS)[number];

export const CLIENT_START_TIME_IDS = [
  'asap',
  '3months',
  '6months',
  '1year',
  'over1year',
  'uncertain',
] as const;
export type ClientStartTimeId = (typeof CLIENT_START_TIME_IDS)[number];

export const CLIENT_COLLABORATION_IDS = [
  'directContract',
  'companyContract',
  'jointVenture',
  'turnkey',
  'consultation',
  'undecided',
] as const;
export type ClientCollaborationId = (typeof CLIENT_COLLABORATION_IDS)[number];

export const CLIENT_BUDGET_IDS = [
  'upTo100b',
  '100to350b',
  'over350b',
  'noEstimate',
  'preferNotDisclose',
] as const;
export type ClientBudgetId = (typeof CLIENT_BUDGET_IDS)[number];

export const YES_NO_IDS = ['yes', 'no'] as const;
export type YesNoId = (typeof YES_NO_IDS)[number];

export const DOCS_STATUS_IDS = ['yes', 'no', 'preparing'] as const;
export type DocsStatusId = (typeof DOCS_STATUS_IDS)[number];

/* Investor Options */
export const INVESTOR_SECTOR_IDS = [
  'residential',
  'villaLuxury',
  'commercialOffice',
  'tourismHospitality',
  'culturalLeisure',
  'industrial',
  'mixedUse',
  'renovationRevitalization',
  'sustainableArch',
  'techSmart',
  'realEstateDevelopment',
  'landAcquisition',
  'other',
] as const;
export type InvestorSectorId = (typeof INVESTOR_SECTOR_IDS)[number];

export const INVESTOR_GEO_SCOPE_IDS = [
  'homeCity',
  'otherCities',
  'tourismZones',
  'urbanGrowthZones',
  'international',
  'noRestriction',
] as const;
export type InvestorGeoScopeId = (typeof INVESTOR_GEO_SCOPE_IDS)[number];

export const URBAN_TEXTURE_IDS = ['urban', 'rural', 'outsideBoundary'] as const;
export type UrbanTextureId = (typeof URBAN_TEXTURE_IDS)[number];

export const INVESTOR_ACTIVITY_TYPE_IDS = [
  'independent',
  'joint',
  'withLandowner',
  'withDeveloper',
  'withArchStudio',
  'viaCompany',
  'other',
] as const;
export type InvestorActivityTypeId = (typeof INVESTOR_ACTIVITY_TYPE_IDS)[number];

export const INVESTOR_ROLE_IDS = [
  'capitalProvider',
  'landownerProvider',
  'financialPartner',
  'executiveFinancialPartner',
  'investorOperator',
  'other',
] as const;
export type InvestorRoleId = (typeof INVESTOR_ROLE_IDS)[number];

export const INVESTOR_CAPITAL_RANGE_IDS = [
  'upTo100b',
  '100to350b',
  'over350b',
  'preferNotDisclose',
] as const;
export type InvestorCapitalRangeId =
  (typeof INVESTOR_CAPITAL_RANGE_IDS)[number];

export const INVESTOR_CAPITAL_TYPE_IDS = [
  'cash',
  'landProperty',
  'nonCashAsset',
  'hybrid',
] as const;
export type InvestorCapitalTypeId = (typeof INVESTOR_CAPITAL_TYPE_IDS)[number];

export const INVESTOR_GOAL_IDS = [
  'financialReturn',
  'valueAppreciation',
  'archParticipation',
  'operatingIncome',
  'commercialExpansion',
  'innovativeProjects',
  'culturalSupport',
  'longTermInvestment',
  'other',
] as const;
export type InvestorGoalId = (typeof INVESTOR_GOAL_IDS)[number];

export const INVESTOR_HORIZON_IDS = [
  'shortUnder1y',
  'medium1to3y',
  'long3to5y',
  'longOver5y',
  'uncertain',
] as const;
export type InvestorHorizonId = (typeof INVESTOR_HORIZON_IDS)[number];

export const INVESTOR_EXP_DOMAIN_IDS = [
  'residential',
  'commercialOffice',
  'tourism',
  'industrial',
  'renovation',
  'other',
] as const;
export type InvestorExpDomainId = (typeof INVESTOR_EXP_DOMAIN_IDS)[number];

export const INVESTOR_SERVICE_IDS = [
  'techFeasibility',
  'conceptSiteAnalysis',
  'readyProjectsIntro',
  'opportunityDiscovery',
  'fundingProjectsIntro',
  'connectLandowners',
  'connectClients',
  'connectArchitects',
  'connectContractors',
  'economicFeasibility',
  'evaluationReports',
  'executionSupervision',
  'technicalHandover',
  'other',
] as const;
export type InvestorServiceId = (typeof INVESTOR_SERVICE_IDS)[number];

export const OUTSIDE_CITY_IDS = ['yes', 'no', 'conditional'] as const;
export type OutsideCityId = (typeof OUTSIDE_CITY_IDS)[number];

/* Landowner Options */
export const LANDOWNER_PROPERTY_TYPE_IDS = [
  'vacantLand',
  'landWithBuilding',
  'residentialProperty',
  'commercialProperty',
  'officeProperty',
  'industrialProperty',
  'agriculturalProperty',
  'mixedUse',
  'other',
] as const;
export type LandownerPropertyTypeId =
  (typeof LANDOWNER_PROPERTY_TYPE_IDS)[number];

export const LANDOWNER_LAND_USE_IDS = [
  'residential',
  'commercial',
  'office',
  'industrial',
  'agricultural',
  'service',
  'tourism',
  'mixedUse',
  'none',
  'other',
] as const;
export type LandownerLandUseId = (typeof LANDOWNER_LAND_USE_IDS)[number];

export const LANDOWNER_CURRENT_STATE_IDS = [
  'barrenLand',
  'hasBuilding',
  'usableBuilding',
  'needsRenovation',
  'unfinished',
  'other',
] as const;
export type LandownerCurrentStateId =
  (typeof LANDOWNER_CURRENT_STATE_IDS)[number];

export const LANDOWNER_ACCESS_IDS = [
  'mainStreet',
  'secondaryStreet',
  'alley',
  'culDeSac',
  'multiAccess',
  'other',
] as const;
export type LandownerAccessId = (typeof LANDOWNER_ACCESS_IDS)[number];

export const LANDOWNER_GOAL_IDS = [
  'sale',
  'rent',
  'jointConstruction',
  'investorPartnership',
  'executionHandover',
  'independentDevelopment',
  'renovationConversion',
  'designProposals',
  'opportunityDiscovery',
  'showcaseUndecided',
  'other',
] as const;
export type LandownerGoalId = (typeof LANDOWNER_GOAL_IDS)[number];

export const LANDOWNER_COOPERATION_IDS = [
  'outrightSale',
  'lease',
  'jointConstruction',
  'investorPartnership',
  'developerPartnership',
  'shareTransfer',
  'operatingRights',
  'variousProposals',
  'undecided',
  'other',
] as const;
export type LandownerCooperationId = (typeof LANDOWNER_COOPERATION_IDS)[number];

export const NEGOTIATION_IDS = ['yes', 'no', 'afterOffer'] as const;
export type NegotiationId = (typeof NEGOTIATION_IDS)[number];

export const OWNERSHIP_STATUS_IDS = [
  'fullDeed',
  'partialOwner',
  'sharedDeed',
  'representative',
  'other',
] as const;
export type OwnershipStatusId = (typeof OWNERSHIP_STATUS_IDS)[number];

export const VISIT_AVAILABILITY_IDS = ['yes', 'no', 'byAppointment'] as const;
export type VisitAvailabilityId = (typeof VISIT_AVAILABILITY_IDS)[number];

export const CONTACT_METHOD_IDS = [
  'phoneCall',
  'platformMessage',
  'email',
  'inPersonMeeting',
] as const;
export type ContactMethodId = (typeof CONTACT_METHOD_IDS)[number];

/* Stage-2 Legal & Location Dossier (Landowner Dashboard) */
export const DEED_TYPE_IDS = [
  'singleLeaf',
  'bookletDeed',
  'endowment',
  'contractual',
  'municipal',
] as const;
export type DeedTypeId = (typeof DEED_TYPE_IDS)[number];

export const PERMIT_STATUS_IDS = [
  'issued',
  'inProgress',
  'notApplied',
  'expired',
] as const;
export type PermitStatusId = (typeof PERMIT_STATUS_IDS)[number];

export const UTILITY_IDS = ['water', 'electricity', 'gas', 'telecom', 'sewage'] as const;
export type UtilityId = (typeof UTILITY_IDS)[number];

/* Client 6-Stage Dossier Milestones */
export const CLIENT_MILESTONE_IDS = [
  'initialRegistration',
  'formReview',
  'phoneCall',
  'meetingBooking',
  'feasibilitySession',
  'contractFinalized',
] as const;
export type ClientMilestoneId = (typeof CLIENT_MILESTONE_IDS)[number];

export type ServiceTaskStatus = 'pending' | 'in_progress' | 'approved';
export const VIRTUAL_TOUR_PHASES = ['existing', 'proposed', 'execution'] as const;
export type VirtualTourPhase = (typeof VIRTUAL_TOUR_PHASES)[number];
