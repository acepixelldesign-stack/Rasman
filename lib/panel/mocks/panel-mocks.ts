import type { Locale } from '@/lib/config/site';
import type {
  ClientBudgetId,
  ClientCollaborationId,
  ClientMilestoneId,
  ClientProjectStageId,
  ClientProjectTypeId,
  ClientPropertyStateId,
  ClientServiceId,
  ClientSiteStatusId,
  ClientStartTimeId,
  DocsStatusId,
  PanelRoleId,
  ServiceTaskStatus,
  VirtualTourPhase,
  YesNoId,
} from '@/lib/panel/config/roles';
import type {
  ClientFormData,
  DesignerFormData,
  InvestorFormData,
  LandownerFormData,
  LandownerLegalDossierData,
  StudentFormData,
  VisitorFormData,
} from '@/lib/panel/schemas/panel-schemas';

export interface LocalizedText {
  readonly fa: string;
  readonly en: string;
}

export function pickText(text: LocalizedText, locale: Locale): string {
  return locale === 'en' ? text.en : text.fa;
}

/* ============================================================================
   CLIENT DASHBOARD MOCKS
   ============================================================================ */

export interface ClientMilestoneItem {
  readonly id: ClientMilestoneId;
  readonly status: 'done' | 'current' | 'upcoming';
  readonly dateLabel: string;
}

export interface ClientServiceTask {
  readonly id: string;
  readonly serviceId: ClientServiceId;
  readonly status: ServiceTaskStatus;
  readonly updatedAt: string;
  readonly leadName: LocalizedText;
  readonly note: LocalizedText;
}

export interface ClientDeliverableItem {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly format: string;
  readonly fileSize: string;
  readonly updatedAt: string;
  readonly phase: LocalizedText;
}

export interface ClientVirtualTourScene {
  readonly phase: VirtualTourPhase;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly elevation: string;
  readonly captureDate: string;
  readonly hotspots: readonly {
    readonly id: string;
    readonly xPercent: number;
    readonly yPercent: number;
    readonly label: LocalizedText;
  }[];
}

export type ClientProjectStatus = 'in_progress' | 'under_review' | 'approved';

export interface ClientProjectRecord {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly location: LocalizedText;
  readonly createdAt: string;
  readonly status: ClientProjectStatus;
  readonly progressPercent: number;
  readonly projectTypes: readonly ClientProjectTypeId[];
  readonly projectCountry: string;
  readonly projectProvince: string;
  readonly projectCity: string;
  readonly projectDistrict: string;
  readonly siteStatus: ClientSiteStatusId;
  readonly landAreaSqm: string;
  readonly targetFloorAreaSqm?: string;
  readonly targetFloors?: string;
  readonly propertyState: ClientPropertyStateId;
  readonly projectStage: ClientProjectStageId;
  readonly servicesNeeded: readonly ClientServiceId[];
  readonly startTimeline: ClientStartTimeId;
  readonly collaborationMode: ClientCollaborationId;
  readonly budgetRange: ClientBudgetId;
  readonly hasPriorArchOrder?: YesNoId;
  readonly hasCurrentTeam?: YesNoId;
  readonly documentsStatus?: DocsStatusId;
  readonly additionalNotes?: string;
  readonly milestones: readonly ClientMilestoneItem[];
  readonly serviceTasks: readonly ClientServiceTask[];
  readonly deliverables: readonly ClientDeliverableItem[];
  readonly virtualTourScenes: readonly ClientVirtualTourScene[];
}

export type PanelMeetingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface PanelMeetingItem {
  readonly id: string;
  readonly mode: 'in_person' | 'online';
  readonly date: string;
  readonly timeSlot: string;
  readonly topic: LocalizedText | string;
  readonly relatedOpportunityCode?: string;
  readonly status: PanelMeetingStatus;
}

export const MOCK_CLIENT_MILESTONES: readonly ClientMilestoneItem[] = [
  { id: 'initialRegistration', status: 'done', dateLabel: '1404/09/02' },
  { id: 'formReview', status: 'done', dateLabel: '1404/09/05' },
  { id: 'phoneCall', status: 'done', dateLabel: '1404/09/08' },
  { id: 'meetingBooking', status: 'current', dateLabel: '1404/09/14' },
  { id: 'feasibilitySession', status: 'upcoming', dateLabel: '—' },
  { id: 'contractFinalized', status: 'upcoming', dateLabel: '—' },
];

export const MOCK_CLIENT_SERVICE_TASKS: readonly ClientServiceTask[] = [
  {
    id: 'srv-1',
    serviceId: 'feasibilityStudies',
    status: 'approved',
    updatedAt: '1404/09/06 · 14:20',
    leadName: { fa: 'دکتر آرش کریمی', en: 'Dr. Arash Karimi' },
    note: {
      fa: 'تحلیل ضوابط طرح تفصیلی و تراکم مجاز تایید شد.',
      en: 'Zoning envelope and allowable FAR analysis approved.',
    },
  },
  {
    id: 'srv-2',
    serviceId: 'architecturalDesign',
    status: 'in_progress',
    updatedAt: '1404/09/12 · 11:05',
    leadName: { fa: 'مهندس سارا معمارزاده', en: 'Sara Memarzadeh' },
    note: {
      fa: 'آلترناتیو دوم حجم و نورگیری در دست تکمیل است.',
      en: 'Massing option B and daylight studies currently in progress.',
    },
  },
  {
    id: 'srv-3',
    serviceId: 'visualization3d',
    status: 'in_progress',
    updatedAt: '1404/09/13 · 16:40',
    leadName: { fa: 'مهندس نیما رستگار', en: 'Nima Rastegar' },
    note: {
      fa: 'مدل‌سازی متریال نما و رندرهای شب در حال اجراست.',
      en: 'Facade material studies and dusk renders underway.',
    },
  },
  {
    id: 'srv-4',
    serviceId: 'constructionDrawings',
    status: 'pending',
    updatedAt: '1404/09/10 · 09:00',
    leadName: { fa: 'مهندس فرهاد نادری', en: 'Farhad Naderi' },
    note: {
      fa: 'پس از تایید نهایی فاز یک آغاز خواهد شد.',
      en: 'Scheduled to start immediately after Phase 1 sign-off.',
    },
  },
];

export const MOCK_CLIENT_DELIVERABLES: readonly ClientDeliverableItem[] = [
  {
    id: 'del-1',
    code: 'RSM-PH0-01',
    title: {
      fa: 'گزارش مطالعات اقلیمی و امکان‌سنجی سایت',
      en: 'Climatic & Site Feasibility Dossier',
    },
    format: 'PDF',
    fileSize: '18.4 MB',
    updatedAt: '1404/09/06',
    phase: { fa: 'فاز صفر', en: 'Phase 0' },
  },
  {
    id: 'del-2',
    code: 'RSM-PH1-04',
    title: {
      fa: 'نقشه‌های کانسپت پلان طبقات و مقاطع',
      en: 'Concept Floor Plans & Architectural Sections',
    },
    format: 'DWG / PDF',
    fileSize: '32.1 MB',
    updatedAt: '1404/09/11',
    phase: { fa: 'فاز یک', en: 'Phase 1' },
  },
  {
    id: 'del-3',
    code: 'RSM-BIM-02',
    title: {
      fa: 'مدل هماهنگ‌شده BIM معماری',
      en: 'Coordinated Architectural BIM Model',
    },
    format: 'IFC / RVT',
    fileSize: '64.8 MB',
    updatedAt: '1404/09/13',
    phase: { fa: 'مدل‌سازی', en: 'BIM' },
  },
];

export const MOCK_VIRTUAL_TOUR_SCENES: readonly ClientVirtualTourScene[] = [
  {
    phase: 'existing',
    title: {
      fa: 'برداشت ۳۶۰ درجه وضعیت موجود سایت',
      en: '360° Existing Site Condition Capture',
    },
    summary: {
      fa: 'ثبت کامل خط آسمان مجاور، شیب توپوگرافی و محورهای دید شمال و جنوب.',
      en: 'Full survey of neighboring skyline, site gradient, and north–south sightlines.',
    },
    elevation: '+1,428m ASL',
    captureDate: '1404/08/28',
    hotspots: [
      {
        id: 'hs-e1',
        xPercent: 28,
        yPercent: 48,
        label: { fa: 'جبهه نورگیر جنوبی', en: 'South Daylight Frontage' },
      },
      {
        id: 'hs-e2',
        xPercent: 68,
        yPercent: 42,
        label: { fa: 'درختان کهنسال حفظ‌شده', en: 'Preserved Mature Trees' },
      },
    ],
  },
  {
    phase: 'proposed',
    title: {
      fa: 'پانورامای ۳۶۰ درجه طرح پیشنهادی رسمان',
      en: '360° Proposed Rasman Architectural Massing',
    },
    summary: {
      fa: 'حیاط میانی اقلیمی، جداره آجر دست‌ساز و تراس‌های سبز پلکانی.',
      en: 'Passive microclimate courtyard, handmade brick veil, and stepped green terraces.',
    },
    elevation: '+12.6m Ridge',
    captureDate: '1404/09/12',
    hotspots: [
      {
        id: 'hs-p1',
        xPercent: 34,
        yPercent: 52,
        label: { fa: 'حیاط مرکزی و حوض اقلیمی', en: 'Central Passive Courtyard' },
      },
      {
        id: 'hs-p2',
        xPercent: 72,
        yPercent: 36,
        label: { fa: 'تراس سبز طبقه سوم', en: 'Level 3 Planted Terrace' },
      },
    ],
  },
  {
    phase: 'execution',
    title: {
      fa: 'پایش ۳۶۰ درجه پیشرفت کارگاه اجرا',
      en: '360° On-Site Execution Progress',
    },
    summary: {
      fa: 'آماده ثبت تصاویر دوره‌ای پس از شروع عملیات گودبرداری و سازه.',
      en: 'Prepared for bi-weekly panoramic captures once structural work commences.',
    },
    elevation: '0% Execution',
    captureDate: '1404/09/14',
    hotspots: [
      {
        id: 'hs-x1',
        xPercent: 50,
        yPercent: 50,
        label: { fa: 'ایستگاه دوربین ثابت کارگاه', en: 'Fixed Site Camera Benchmark' },
      },
    ],
  },
];

export const MOCK_INITIAL_MEETINGS: readonly PanelMeetingItem[] = [
  {
    id: 'mtg-1',
    mode: 'online',
    date: '1404/09/24',
    timeSlot: '14:00 – 15:00',
    topic: {
      fa: 'بازبینی متریال نما و جزئیات نورپردازی حیاط مرکزی',
      en: 'Facade Material Review & Central Courtyard Lighting Details',
    },
    status: 'pending',
  },
  {
    id: 'mtg-2',
    mode: 'in_person',
    date: '1404/09/18',
    timeSlot: '10:30 – 11:30',
    topic: {
      fa: 'جلسه امکان‌سنجی و بررسی آلترناتیوهای کانسپت',
      en: 'Feasibility Review & Concept Massing Presentation',
    },
    status: 'confirmed',
  },
  {
    id: 'mtg-3',
    mode: 'in_person',
    date: '1404/09/08',
    timeSlot: '11:00 – 12:00',
    topic: {
      fa: 'نشست معارفه و تدوین برنامه فیزیکی پروژه',
      en: 'Kickoff Briefing & Architectural Program Alignment',
    },
    status: 'completed',
  },
  {
    id: 'mtg-4',
    mode: 'online',
    date: '1404/09/12',
    timeSlot: '16:00 – 17:00',
    topic: {
      fa: 'هماهنگی اولیه با مشاور تأسیسات مکانیکی',
      en: 'Initial Coordination with MEP Engineering Consultant',
    },
    status: 'cancelled',
  },
];

export const MEETING_TIME_SLOTS: readonly string[] = [
  '09:30 – 10:30',
  '11:00 – 12:00',
  '14:00 – 15:00',
  '16:00 – 17:00',
];

export const MOCK_CLIENT_PROJECTS: readonly ClientProjectRecord[] = [
  {
    id: 'prj-1',
    code: 'RSM-PRJ-401',
    title: {
      fa: 'ویلای پایدار حیاط‌محور — لواسان',
      en: 'Courtyard Sustainable Villa — Lavasan',
    },
    location: {
      fa: 'ایران، تهران، لواسان، ناران',
      en: 'Iran, Tehran, Lavasan, Naran',
    },
    createdAt: '1404/09/02',
    status: 'in_progress',
    progressPercent: 58,
    projectTypes: ['villa', 'landscapeDesign'],
    projectCountry: 'ایران',
    projectProvince: 'تهران',
    projectCity: 'لواسان',
    projectDistrict: 'ناران',
    siteStatus: 'landowner',
    landAreaSqm: '720',
    targetFloorAreaSqm: '540',
    targetFloors: '3',
    propertyState: 'vacantLand',
    projectStage: 'architecturalDesign',
    servicesNeeded: [
      'feasibilityStudies',
      'architecturalDesign',
      'visualization3d',
      'constructionDrawings',
    ],
    startTimeline: '3months',
    collaborationMode: 'directContract',
    budgetRange: '100to350b',
    hasPriorArchOrder: 'no',
    hasCurrentTeam: 'no',
    documentsStatus: 'yes',
    additionalNotes: 'اولویت با معماری پایدار، حیاط میانی و مصالح طبیعی.',
    milestones: MOCK_CLIENT_MILESTONES,
    serviceTasks: MOCK_CLIENT_SERVICE_TASKS,
    deliverables: MOCK_CLIENT_DELIVERABLES,
    virtualTourScenes: MOCK_VIRTUAL_TOUR_SCENES,
  },
  {
    id: 'prj-2',
    code: 'RSM-PRJ-388',
    title: {
      fa: 'گالری معماری و مرکز فرهنگی آجر — اصفهان',
      en: 'Brick Cultural Center & Gallery — Isfahan',
    },
    location: {
      fa: 'ایران، اصفهان، اصفهان، جلفا',
      en: 'Iran, Isfahan, Isfahan, Jolfa',
    },
    createdAt: '1404/07/18',
    status: 'approved',
    progressPercent: 100,
    projectTypes: ['culturalEducational', 'renovation'],
    projectCountry: 'ایران',
    projectProvince: 'اصفهان',
    projectCity: 'اصفهان',
    projectDistrict: 'جلفا',
    siteStatus: 'landowner',
    landAreaSqm: '1150',
    targetFloorAreaSqm: '1850',
    targetFloors: '2',
    propertyState: 'needsRenovation',
    projectStage: 'execution',
    servicesNeeded: [
      'feasibilityStudies',
      'architecturalDesign',
      'constructionDrawings',
      'supervision',
    ],
    startTimeline: 'asap',
    collaborationMode: 'jointVenture',
    budgetRange: 'over350b',
    hasPriorArchOrder: 'yes',
    hasCurrentTeam: 'no',
    documentsStatus: 'yes',
    milestones: MOCK_CLIENT_MILESTONES.map((m) => ({
      ...m,
      status: 'done',
      dateLabel: m.dateLabel === '—' ? '1404/08/25' : m.dateLabel,
    })),
    serviceTasks: MOCK_CLIENT_SERVICE_TASKS.map((t) => ({
      ...t,
      status: 'approved',
    })),
    deliverables: MOCK_CLIENT_DELIVERABLES,
    virtualTourScenes: MOCK_VIRTUAL_TOUR_SCENES,
  },
];

/* ============================================================================
   LANDOWNER DASHBOARD MOCKS
   ============================================================================ */

export interface LandownerPropertyRecord {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly location: LocalizedText;
  readonly areaSqm: string;
  readonly appraisalStatus: LocalizedText;
  readonly visitSchedule: string;
  readonly legalCompleted: boolean;
  readonly province?: string;
  readonly city?: string;
  readonly district?: string;
  readonly propertyType?: string;
  readonly currentLandUse?: string;
  readonly currentState?: string;
  readonly accessType?: string;
  readonly ownershipStatus?: string;
  readonly estimatedValue?: string;
  readonly existingBuiltAreaSqm?: string;
  readonly existingFloors?: string;
  readonly notes?: string;
  readonly legalDossier?: LandownerLegalDossierData;
}

export interface LandownerProposalItem {
  readonly id: string;
  readonly senderTitle: LocalizedText;
  readonly type: LocalizedText;
  readonly shareSummary: LocalizedText;
  readonly submittedAt: string;
}

export const MOCK_LANDOWNER_PROPERTIES: readonly LandownerPropertyRecord[] = [
  {
    id: 'prop-1',
    code: 'RSM-LND-408',
    title: {
      fa: 'قطعه زمین مسکونی — زعفرانیه',
      en: 'Residential Parcel — Zafaraniyeh',
    },
    location: { fa: 'تهران، تهران، زعفرانیه', en: 'Tehran, Tehran, Zafaraniyeh' },
    province: 'تهران',
    city: 'تهران',
    district: 'زعفرانیه',
    areaSqm: '680',
    appraisalStatus: {
      fa: 'کارشناسی اولیه انجام شد (ضریب تراکم ۳۶۰٪)',
      en: 'Initial technical appraisal completed (360% FAR)',
    },
    visitSchedule: '1404/09/20 · 11:00',
    legalCompleted: true,
    propertyType: 'vacantLand',
    currentLandUse: 'residential',
    currentState: 'barrenLand',
    accessType: 'mainStreet',
    ownershipStatus: 'fullDeed',
    estimatedValue: '280 میلیارد تومان',
    legalDossier: {
      exactAddress: 'تهران، زعفرانیه، خیابان مقدس اردبیلی، پلاک ۴۸',
      postalCode: '1988612345',
      latitude: 35.8044,
      longitude: 51.4162,
      deedType: 'singleLeaf',
      permitStatus: 'inProgress',
      hasMortgageOrLien: 'no',
      hasLegalDispute: 'no',
      utilities: ['water', 'electricity', 'gas'],
      deedFileName: 'sanad-zafaraniyeh.pdf',
      cadastralMapFileName: 'utm-parcel-408.dwg',
      architecturalPlanFileName: '',
    },
  },
  {
    id: 'prop-2',
    code: 'RSM-LND-422',
    title: {
      fa: 'ساختمان ویلایی کلنگی — نیاوران',
      en: 'Legacy Villa Parcel — Niavaran',
    },
    location: { fa: 'تهران، تهران، نیاوران', en: 'Tehran, Tehran, Niavaran' },
    province: 'تهران',
    city: 'تهران',
    district: 'نیاوران',
    areaSqm: '520',
    existingBuiltAreaSqm: '310',
    existingFloors: '2',
    appraisalStatus: {
      fa: 'در انتظار تکمیل پرونده حقوقی و بررسی کارشناس',
      en: 'Pending legal dossier & site appraisal',
    },
    visitSchedule: '1404/09/27 · 10:30',
    legalCompleted: false,
    propertyType: 'oldStructure',
    currentLandUse: 'residential',
    currentState: 'demolishableBuilding',
    accessType: 'alley',
    ownershipStatus: 'fullDeed',
    estimatedValue: '195 میلیارد تومان',
    legalDossier: {
      exactAddress: '',
      postalCode: '',
      latitude: 35.814,
      longitude: 51.448,
      deedType: 'singleLeaf',
      permitStatus: 'notApplied',
      hasMortgageOrLien: 'no',
      hasLegalDispute: 'no',
      utilities: ['water', 'electricity', 'gas'],
      deedFileName: '',
      cadastralMapFileName: '',
      architecturalPlanFileName: '',
    },
  },
];

export const MOCK_LANDOWNER_PROPOSALS: readonly LandownerProposalItem[] = [
  {
    id: 'offer-1',
    senderTitle: {
      fa: 'کنسرسیوم سرمایه‌گذاری توسعه پایدار پارس',
      en: 'Pars Sustainable Development Consortium',
    },
    type: { fa: 'مشارکت در ساخت ۶۰ / ۴۰', en: '60 / 40 Joint Construction' },
    shareSummary: {
      fa: 'تأمین کامل سرمایه ساخت + طراحی و اجرا توسط استودیو رسمان',
      en: '100% construction capital + turnkey architecture by Rasman',
    },
    submittedAt: '1404/09/11',
  },
  {
    id: 'offer-2',
    senderTitle: {
      fa: 'گروه سرمایه‌گذاری معماری افق',
      en: 'Ofogh Architectural Investment Group',
    },
    type: { fa: 'مشارکت با بلاعوض + ضمانت بانکی', en: 'Joint Venture + Cash Bonus' },
    shareSummary: {
      fa: 'پیشنهاد طراحی بوتیک‌رزیدنس پایدار با افق اجرای ۲۴ ماهه',
      en: 'Sustainable boutique residence proposal · 24-month delivery',
    },
    submittedAt: '1404/09/13',
  },
];

/* ============================================================================
   INVESTOR DASHBOARD MOCKS
   ============================================================================ */

export interface InvestorOpportunityItem {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly location: LocalizedText;
  readonly sector: LocalizedText;
  readonly capitalRequired: LocalizedText;
  readonly projectedRoi: string;
  readonly horizon: LocalizedText;
  readonly areaSqm: string;
}

export interface FeasibilityReportItem {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly irrPercent: string;
  readonly paybackPeriod: LocalizedText;
  readonly updatedAt: string;
}

export const MOCK_INVESTOR_OPPORTUNITIES: readonly InvestorOpportunityItem[] = [
  {
    id: 'opp-1',
    code: 'INV-2025-09',
    title: {
      fa: 'اقامتگاه بوم‌گردی و بوتیک‌هتل کوهستانی لواسان',
      en: 'Lavasan Mountain Eco-Boutique Hospitality',
    },
    location: { fa: 'استان تهران، لواسان', en: 'Tehran Province, Lavasan' },
    sector: { fa: 'گردشگری و اقامتی', en: 'Tourism & Hospitality' },
    capitalRequired: { fa: '۱۸۰ میلیارد تومان', en: '180B IRR' },
    projectedRoi: '34% / yr',
    horizon: { fa: '۲۴ ماه', en: '24 Months' },
    areaSqm: '2,450',
  },
  {
    id: 'opp-2',
    code: 'INV-2025-14',
    title: {
      fa: 'مجموعه مسکونی پایدار حیاط‌محور — شیراز',
      en: 'Courtyard Sustainable Residences — Shiraz',
    },
    location: { fa: 'استان فارس، شیراز', en: 'Fars Province, Shiraz' },
    sector: { fa: 'مسکونی پایدار', en: 'Sustainable Residential' },
    capitalRequired: { fa: '۲۴۰ میلیارد تومان', en: '240B IRR' },
    projectedRoi: '31% / yr',
    horizon: { fa: '۳۰ ماه', en: '30 Months' },
    areaSqm: '4,100',
  },
  {
    id: 'opp-3',
    code: 'INV-2025-18',
    title: {
      fa: 'بازآفرینی خانه تاریخی به مرکز فرهنگی-تجاری کاشان',
      en: 'Heritage Adaptive Reuse Cultural Hub — Kashan',
    },
    location: { fa: 'استان اصفهان، کاشان', en: 'Isfahan Province, Kashan' },
    sector: { fa: 'بازسازی و احیا', en: 'Adaptive Reuse' },
    capitalRequired: { fa: '۹۵ میلیارد تومان', en: '95B IRR' },
    projectedRoi: '28% / yr',
    horizon: { fa: '۱۸ ماه', en: '18 Months' },
    areaSqm: '1,320',
  },
];

export const MOCK_FEASIBILITY_REPORTS: readonly FeasibilityReportItem[] = [
  {
    id: 'feas-1',
    code: 'FS-LV-04',
    title: {
      fa: 'گزارش جامع امکان‌سنجی اقتصادی بوتیک‌هتل لواسان',
      en: 'Lavasan Eco-Hotel Economic Feasibility Study',
    },
    irrPercent: '34.2%',
    paybackPeriod: { fa: '۳.۱ سال', en: '3.1 Years' },
    updatedAt: '1404/09/10',
  },
  {
    id: 'feas-2',
    code: 'FS-SH-02',
    title: {
      fa: 'تحلیل حساسیت و جریان نقدی مجتمع مسکونی شیراز',
      en: 'Shiraz Courtyard Residences Cashflow & Sensitivity',
    },
    irrPercent: '31.5%',
    paybackPeriod: { fa: '۲.۶ سال', en: '2.6 Years' },
    updatedAt: '1404/09/12',
  },
];

export const MOCK_INVESTOR_MEETINGS: readonly PanelMeetingItem[] = [
  {
    id: 'inv-mtg-1',
    mode: 'in_person',
    date: '1404/09/23',
    timeSlot: '11:00 – 12:00',
    relatedOpportunityCode: 'INV-2025-09',
    topic: {
      fa: 'بررسی مدل مالی و سناریوی بازگشت سرمایه بوتیک‌هتل لواسان',
      en: 'Financial Model & Payback Review — Lavasan Eco-Hotel',
    },
    status: 'confirmed',
  },
  {
    id: 'inv-mtg-2',
    mode: 'online',
    date: '1404/09/28',
    timeSlot: '16:00 – 17:00',
    relatedOpportunityCode: 'INV-2025-14',
    topic: {
      fa: 'نشست امکان‌سنجی فنی و ساختار مشارکت مجموعه مسکونی شیراز',
      en: 'Technical Feasibility & JV Structuring — Shiraz Residences',
    },
    status: 'pending',
  },
  {
    id: 'inv-mtg-3',
    mode: 'in_person',
    date: '1404/09/09',
    timeSlot: '14:00 – 15:00',
    relatedOpportunityCode: 'INV-2025-18',
    topic: {
      fa: 'معارفه پورتفولیو پروژه‌های احیای بافت تاریخی و گردشگری',
      en: 'Heritage Adaptive Reuse Portfolio Briefing',
    },
    status: 'completed',
  },
];

/* ============================================================================
   DESIGNER DASHBOARD MOCKS
   ============================================================================ */

export interface DesignerCallItem {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly scope: LocalizedText;
  readonly requiredTools: readonly string[];
  readonly deadline: string;
  readonly feeRange: LocalizedText;
}

export const MOCK_DESIGNER_CALLS: readonly DesignerCallItem[] = [
  {
    id: 'call-1',
    code: 'CALL-404-07',
    title: {
      fa: 'طراحی فاز دو و مدل‌سازی BIM پاویون فرهنگی',
      en: 'Phase 2 Construction Drawings & BIM — Cultural Pavilion',
    },
    scope: { fa: 'مدل‌سازی LOD 350 و جزئیات نما', en: 'LOD 350 BIM & Facade Detailing' },
    requiredTools: ['Revit', 'AutoCAD'],
    deadline: '1404/09/25',
    feeRange: { fa: 'پروژه‌ای · توافقی', en: 'Fixed Fee · Negotiable' },
  },
  {
    id: 'call-2',
    code: 'CALL-404-11',
    title: {
      fa: 'مطالعه پارامتریک پوسته سایه‌بان اقلیمی',
      en: 'Parametric Solar-Shading Envelope Study',
    },
    scope: { fa: 'بهینه‌سازی تابش و خروجی ساخت دیجیتال', en: 'Daylight Optimization & Digital Fabrication' },
    requiredTools: ['Rhino', 'Grasshopper'],
    deadline: '1404/09/29',
    feeRange: { fa: 'پروژه‌ای · مرحله‌ای', en: 'Milestone Contract' },
  },
  {
    id: 'call-3',
    code: 'CALL-404-15',
    title: {
      fa: 'طراحی داخلی و نورپردازی گالری معماری معاصر',
      en: 'Interior Architecture & Lighting — Contemporary Gallery',
    },
    scope: { fa: 'طراحی داخلی، متریال‌برد و رندرینگ', en: 'Interior Design, Material Board & Viz' },
    requiredTools: ['3ds Max', 'V-Ray', 'Photoshop'],
    deadline: '1404/10/04',
    feeRange: { fa: 'پروژه‌ای · توافقی', en: 'Fixed Fee · Negotiable' },
  },
];

/* ============================================================================
   STUDENT DASHBOARD MOCKS
   ============================================================================ */

export interface StudentSkillTrack {
  readonly id: string;
  readonly title: LocalizedText;
  readonly level: LocalizedText;
  readonly duration: LocalizedText;
  readonly modulesCount: number;
}

export interface StudentVisitEvent {
  readonly id: string;
  readonly code: string;
  readonly title: LocalizedText;
  readonly city: LocalizedText;
  readonly topic: LocalizedText;
  readonly date: string;
  readonly seatsLeft: number;
}

export const MOCK_STUDENT_TRACKS: readonly StudentSkillTrack[] = [
  {
    id: 'trk-1',
    title: {
      fa: 'مسیر جامع BIM و مستندسازی اجرایی با Revit',
      en: 'Comprehensive BIM & Execution Documentation in Revit',
    },
    level: { fa: 'متوسط تا پیشرفته', en: 'Intermediate to Advanced' },
    duration: { fa: '۶ هفته · ۱۲ جلسه', en: '6 Weeks · 12 Sessions' },
    modulesCount: 12,
  },
  {
    id: 'trk-2',
    title: {
      fa: 'کارگاه معماری پایدار و تحلیل انرژی اقلیمی',
      en: 'Sustainable Architecture & Passive Energy Simulation',
    },
    level: { fa: 'مقدماتی تا متوسط', en: 'Foundation to Intermediate' },
    duration: { fa: '۴ هفته · ۸ جلسه', en: '4 Weeks · 8 Sessions' },
    modulesCount: 8,
  },
  {
    id: 'trk-3',
    title: {
      fa: 'طراحی پارامتریک و کاربرد هوش مصنوعی در کانسپت',
      en: 'Parametric Workflows & AI in Architectural Ideation',
    },
    level: { fa: 'متوسط', en: 'Intermediate' },
    duration: { fa: '۵ هفته · ۱۰ جلسه', en: '5 Weeks · 10 Sessions' },
    modulesCount: 10,
  },
];

export const MOCK_STUDENT_VISITS: readonly StudentVisitEvent[] = [
  {
    id: 'vis-1',
    code: 'VST-104',
    title: {
      fa: 'بازدید میدانی کارگاه اجرای سازه بتنی اکسپوز',
      en: 'Field Visit: Exposed Architectural Concrete Construction Site',
    },
    city: { fa: 'تهران', en: 'Tehran' },
    topic: { fa: 'کارگاه‌های ساختمانی', en: 'Construction Sites' },
    date: '1404/09/22 · 09:00',
    seatsLeft: 7,
  },
  {
    id: 'vis-2',
    code: 'VST-108',
    title: {
      fa: 'کمپ دو روزه بررسی بافت تاریخی و اقلیم کویری یزد',
      en: '2-Day Historic Urban Fabric & Desert Climate Camp — Yazd',
    },
    city: { fa: 'یزد', en: 'Yazd' },
    topic: { fa: 'بناهای تاریخی و معماری پایدار', en: 'Historic & Sustainable Architecture' },
    date: '1404/10/03 – 1404/10/04',
    seatsLeft: 12,
  },
  {
    id: 'vis-3',
    code: 'VST-112',
    title: {
      fa: 'بازدید تخصصی کارخانه تولید آجر نسوز و متریال‌های بومی',
      en: 'Material Factory Tour: Kiln-Fired Brick & Earth Craft',
    },
    city: { fa: 'اصفهان', en: 'Isfahan' },
    topic: { fa: 'کارخانه‌ها', en: 'Material Factories' },
    date: '1404/10/11 · 10:00',
    seatsLeft: 9,
  },
];

/* ============================================================================
   VISITOR DASHBOARD MOCKS
   ============================================================================ */

export interface VisitorSavedItem {
  readonly id: string;
  readonly category: 'project' | 'magazine' | 'podcast';
  readonly title: LocalizedText;
  readonly meta: LocalizedText;
  readonly href: string;
}

export interface VisitorEventItem {
  readonly id: string;
  readonly title: LocalizedText;
  readonly date: string;
  readonly venue: LocalizedText;
  readonly interestTag: LocalizedText;
}

export const MOCK_VISITOR_SAVED_ITEMS: readonly VisitorSavedItem[] = [
  {
    id: 'sav-1',
    category: 'project',
    title: {
      fa: 'پاویون آجر و نور کویر',
      en: 'Desert Brick & Daylight Pavilion',
    },
    meta: { fa: 'پروژه معماری پایدار', en: 'Sustainable Architecture Project' },
    href: '/projects?mode=sustainable',
  },
  {
    id: 'sav-2',
    category: 'magazine',
    title: {
      fa: 'تأملاتی بر سکوت فضا در معماری معاصر ایران',
      en: 'Reflections on Spatial Silence in Contemporary Architecture',
    },
    meta: { fa: 'مجله رسمان · ۶ دقیقه مطالعه', en: 'Rasman Magazine · 6 min read' },
    href: '/magazine',
  },
  {
    id: 'sav-3',
    category: 'podcast',
    title: {
      fa: 'اپیزود ۱۲: گفت‌وگو درباره مصالح بومی و اقلیم',
      en: 'Episode 12: Vernacular Materials & Passive Climates',
    },
    meta: { fa: 'پادکست رسمان · ۴۲ دقیقه', en: 'Rasman Podcast · 42 min' },
    href: '/podcast',
  },
];

export const MOCK_VISITOR_EVENTS: readonly VisitorEventItem[] = [
  {
    id: 'evt-1',
    title: {
      fa: 'نمایشگاه ماکت‌ها و اسکیس‌های معماری معاصر رسمان',
      en: 'Rasman Contemporary Architectural Models & Sketches Exhibition',
    },
    date: '1404/09/26 · 16:00',
    venue: { fa: 'تهران، گالری معماری رسمان', en: 'Tehran, Rasman Architecture Gallery' },
    interestTag: { fa: 'معماری معاصر · ماکت', en: 'Contemporary · Model Making' },
  },
  {
    id: 'evt-2',
    title: {
      fa: 'نشست تخصصی فلسفه مکان و معماری ایرانی-اسلامی',
      en: 'Symposium: Philosophy of Place & Iranian-Islamic Spatial Order',
    },
    date: '1404/10/08 · 18:00',
    venue: { fa: 'تهران، خانه هنرمندان / آنلاین', en: 'Tehran / Live Stream' },
    interestTag: { fa: 'فلسفه و نظریه · معماری تاریخی', en: 'Theory · Historic Architecture' },
  },
  {
    id: 'evt-3',
    title: {
      fa: 'سمینار شهرهای هوشمند و معماری پایدار فردا',
      en: 'Forum: Smart Cities & Resilient Sustainable Architecture',
    },
    date: '1404/10/19 · 15:30',
    venue: { fa: 'اصفهان، مرکز همایش‌های معماری', en: 'Isfahan Architecture Forum' },
    interestTag: { fa: 'معماری پایدار · هوشمند', en: 'Sustainable · Smart Architecture' },
  },
];

/* ============================================================================
   NOTIFICATIONS MOCKS
   ============================================================================ */

export interface PanelNotificationItem {
  readonly id: string;
  readonly role: PanelRoleId | 'all';
  readonly title: LocalizedText;
  readonly body: LocalizedText;
  readonly timestamp: string;
  readonly read: boolean;
}

export const MOCK_INITIAL_NOTIFICATIONS: readonly PanelNotificationItem[] = [
  {
    id: 'ntf-1',
    role: 'client',
    title: {
      fa: 'گزارش امکان‌سنجی سایت تایید شد',
      en: 'Site Feasibility Report Approved',
    },
    body: {
      fa: 'فایل PDF فاز صفر در بخش مدارک و فایل‌های تحویلی آماده دانلود است.',
      en: 'Phase 0 PDF package is now ready in your Deliverables section.',
    },
    timestamp: '1404/09/13 · 14:15',
    read: false,
  },
  {
    id: 'ntf-2',
    role: 'landowner',
    title: {
      fa: 'پیشنهاد جدید مشارکت در ساخت ثبت شد',
      en: 'New Joint-Construction Offer Received',
    },
    body: {
      fa: 'گروه سرمایه‌گذاری افق پیشنهاد جدیدی برای ملک زعفرانیه ارسال کرده است.',
      en: 'Ofogh Investment Group submitted a proposal for your Zafaraniyeh parcel.',
    },
    timestamp: '1404/09/13 · 11:30',
    read: false,
  },
  {
    id: 'ntf-3',
    role: 'all',
    title: {
      fa: 'به فضای کاری یکپارچه رسمان خوش آمدید',
      en: 'Welcome to Rasman Unified Workspace',
    },
    body: {
      fa: 'از سایدبار کنار می‌توانید در هر زمان نقش‌های جدید به حساب خود اضافه کنید.',
      en: 'You can add and switch between multiple roles anytime from the workspace sidebar.',
    },
    timestamp: '1404/09/10 · 09:00',
    read: true,
  },
];

/* ============================================================================
   DEMO EXISTING ACCOUNT PRESET (FOR DIRECT LOGIN -> /panel/dashboard)
   ============================================================================ */

export const DEMO_EXISTING_ROLE_DATA: {
  readonly client: ClientFormData;
  readonly landowner: LandownerFormData;
  readonly investor: InvestorFormData;
  readonly designer: DesignerFormData;
  readonly student: StudentFormData;
  readonly visitor: VisitorFormData;
} = {
  client: {
    entityType: 'individual',
    fullName: 'سهراب محمدی',
    phone: '09121111111',
    email: 'sohrab.mohammadi@example.com',
    province: 'تهران',
    city: 'تهران',
    companyName: '',
    nationalId: '',
    representativeName: '',
    projectTypes: ['villa', 'landscapeDesign'],
    projectCountry: 'ایران',
    projectProvince: 'تهران',
    projectCity: 'لواسان',
    projectDistrict: 'ناران',
    siteStatus: 'landowner',
    landAreaSqm: '720',
    targetFloorAreaSqm: '540',
    targetFloors: '3',
    propertyState: 'vacantLand',
    projectStage: 'architecturalDesign',
    servicesNeeded: [
      'feasibilityStudies',
      'architecturalDesign',
      'visualization3d',
      'constructionDrawings',
    ],
    startTimeline: '3months',
    collaborationMode: 'directContract',
    budgetRange: '100to350b',
    hasPriorArchOrder: 'no',
    hasCurrentTeam: 'no',
    documentsStatus: 'yes',
    additionalNotes: 'اولویت با معماری پایدار، حیاط میانی و مصالح طبیعی.',
  },
  landowner: {
    entityType: 'individual',
    fullName: 'سهراب محمدی',
    phone: '09121111111',
    email: 'sohrab.mohammadi@example.com',
    province: 'تهران',
    city: 'تهران',
    companyName: '',
    nationalId: '',
    representativeName: '',
    propertyType: 'vacantLand',
    currentLandUse: 'residential',
    totalLandAreaSqm: '680',
    existingBuiltAreaSqm: '',
    existingFloors: '',
    currentState: 'barrenLand',
    district: 'زعفرانیه',
    accessType: 'mainStreet',
    registrationGoals: ['jointConstruction', 'investorPartnership'],
    cooperationTypes: ['jointConstruction', 'investorPartnership'],
    estimatedValue: '280 میلیارد تومان',
    proposedSalePrice: '',
    expectedRentAmount: '',
    financialNegotiation: 'afterOffer',
    ownershipStatus: 'fullDeed',
    hasPriorOffers: 'yes',
    hasJointBuildExperience: 'no',
    hasCurrentAdvisor: 'no',
    siteVisitAvailable: 'byAppointment',
    preferredContactMethod: 'inPersonMeeting',
    additionalNotes: '',
  },
  investor: {
    entityType: 'legal',
    fullName: 'سهراب محمدی',
    phone: '09121111111',
    email: 'sohrab.mohammadi@example.com',
    province: 'تهران',
    city: 'تهران',
    companyName: 'توسعه معماری افق رسمان',
    nationalId: '14008812345',
    representativeName: 'سهراب محمدی',
    sectors: ['tourismHospitality', 'sustainableArch'],
    locationSelected: 'no',
    projectCountry: '',
    projectProvince: '',
    projectCity: '',
    projectDistrict: '',
    preferredGeoScopes: ['tourismZones', 'urbanGrowthZones'],
    urbanTexture: '',
    activityType: 'withArchStudio',
    desiredRole: 'financialPartner',
    landAreaSqm: '',
    capitalRange: '100to350b',
    capitalType: 'hybrid',
    permitActionTaken: '',
    tourismFacilityDecided: '',
    primaryGoals: ['financialReturn', 'archParticipation'],
    timeHorizon: 'medium1to3y',
    hasInvestedBefore: 'yes',
    experienceDomains: ['residential', 'tourism'],
    servicesFromRasman: [
      'techFeasibility',
      'economicFeasibility',
      'readyProjectsIntro',
    ],
    hasSpecificProject: 'no',
    canPartnerOutsideCity: 'yes',
    additionalNotes: '',
  },
  designer: {
    entityType: 'individual',
    fullName: 'سهراب محمدی',
    professionalTitle: 'architect',
    fieldSpecialty: 'معماری پایدار و طراحی اقلیمی',
    degree: 'master',
    experienceYears: '5to10',
    workStatus: 'studioOwner',
    companyName: '',
    legalEntityType: '',
    nationalId: '',
    activityDomain: '',
    representativeName: '',
    softwares: ['revit', 'rhino', 'grasshopper', 'autocad', 'vray'],
    softwareOther: '',
    softwareProficiency: {
      revit: 'professional',
      rhino: 'advanced',
      grasshopper: 'advanced',
      autocad: 'professional',
      vray: 'intermediate',
    },
    specialties: ['architecturalDesign', 'sustainableDesign', 'adaptiveReuse'],
    portfolioUrl: 'https://behance.net/rasman-architect',
    websiteUrl: 'https://rasman.studio',
    projectCount: '10to20',
  },
  student: {
    fullName: 'سهراب محمدی',
    university: 'دانشگاه تهران — پردیس هنرهای زیبا',
    major: 'مهندسی معماری',
    degree: 'master',
    academicTerm: 'ترم ۳ ارشد',
    softwares: ['revit', 'rhino', 'autocad', 'photoshop'],
    softwareOther: '',
    softwareProficiency: {
      revit: 'intermediate',
      rhino: 'advanced',
      autocad: 'advanced',
      photoshop: 'intermediate',
    },
    skillNeeds: ['bim', 'sustainableArchitecture', 'aiInArchitecture'],
    skillNeedOther: '',
    visitInterest: 'veryInterested',
    visitTopics: ['historicBuildings', 'constructionSites', 'sustainableArchitecture'],
    visitLocations: ['homeCity', 'historicRegions'],
    specialtyInterests: ['sustainableArch', 'parametricDesign', 'historicArch'],
  },
  visitor: {
    fullName: 'سهراب محمدی',
    profession: 'architectureEnthusiast',
    studyField: 'معماری',
    lastDegree: 'کارشناسی',
    architectureInterests: [
      'contemporaryArch',
      'iranianIslamicArch',
      'sustainableArch',
      'philosophyTheory',
      'modelMaking',
    ],
    motivations: ['expandKnowledge', 'exploreWorks', 'newsEvents'],
  },
};

export const DEMO_INITIAL_LEGAL_DOSSIER: LandownerLegalDossierData = {
  exactAddress: '',
  postalCode: '',
  latitude: 35.8044,
  longitude: 51.4162,
  deedType: 'singleLeaf',
  permitStatus: 'inProgress',
  hasMortgageOrLien: 'no',
  hasLegalDispute: 'no',
  utilities: ['water', 'electricity', 'gas'],
  deedFileName: '',
  cadastralMapFileName: '',
  architecturalPlanFileName: '',
};
