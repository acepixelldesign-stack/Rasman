'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  PANEL_DEMO_ACCOUNTS,
  PANEL_STORAGE_KEY,
  type ClientBudgetId,
  type ClientCollaborationId,
  type ClientProjectStageId,
  type ClientProjectTypeId,
  type ClientPropertyStateId,
  type ClientServiceId,
  type ClientSiteStatusId,
  type ClientStartTimeId,
  type DocsStatusId,
  type PanelRoleId,
  type ServiceTaskStatus,
  type YesNoId,
} from '@/lib/panel/config/roles';
import {
  DEMO_EXISTING_ROLE_DATA,
  DEMO_INITIAL_LEGAL_DOSSIER,
  MOCK_CLIENT_DELIVERABLES,
  MOCK_CLIENT_MILESTONES,
  MOCK_CLIENT_PROJECTS,
  MOCK_CLIENT_SERVICE_TASKS,
  MOCK_INITIAL_MEETINGS,
  MOCK_INITIAL_NOTIFICATIONS,
  MOCK_INVESTOR_MEETINGS,
  MOCK_LANDOWNER_PROPERTIES,
  MOCK_VIRTUAL_TOUR_SCENES,
  MOCK_VISITOR_SAVED_ITEMS,
  type ClientProjectRecord,
  type ClientServiceTask,
  type LandownerPropertyRecord,
  type PanelMeetingItem,
  type PanelNotificationItem,
} from '@/lib/panel/mocks/panel-mocks';
import {
  normalizeDigits,
  type ClientFormData,
  type DesignerFormData,
  type InvestorFormData,
  type LandownerFormData,
  type LandownerLegalDossierData,
  type StudentFormData,
  type VisitorFormData,
} from '@/lib/panel/schemas/panel-schemas';

export type AuthMethod = 'phone' | 'email';

export type WorkspaceSectionId =
  | 'projects'
  | 'meetings'
  | 'properties'
  | 'proposals'
  | 'profile'
  | 'opportunities'
  | 'feasibility'
  | 'skillsMatrix'
  | 'calls'
  | 'learningPath'
  | 'scientificVisits'
  | 'savedLibrary'
  | 'eventsCalendar'
  | 'accountInfo'
  | 'notifications';

export function getDefaultSectionForRole(role: PanelRoleId): WorkspaceSectionId {
  switch (role) {
    case 'client':
      return 'projects';
    case 'landowner':
      return 'properties';
    case 'investor':
      return 'profile';
    case 'designer':
      return 'skillsMatrix';
    case 'student':
      return 'learningPath';
    case 'visitor':
      return 'savedLibrary';
  }
}

export interface RoleDrafts {
  student?: Partial<StudentFormData>;
  designer?: Partial<DesignerFormData>;
  visitor?: Partial<VisitorFormData>;
  client?: Partial<ClientFormData>;
  investor?: Partial<InvestorFormData>;
  landowner?: Partial<LandownerFormData>;
}

export interface RoleSubmittedData {
  student?: StudentFormData;
  designer?: DesignerFormData;
  visitor?: VisitorFormData;
  client?: ClientFormData;
  investor?: InvestorFormData;
  landowner?: LandownerFormData;
}

export interface PanelAccountState {
  readonly isAuthenticated: boolean;
  readonly authMethod: AuthMethod;
  readonly phone: string;
  readonly phoneVerified: boolean;
  readonly email: string;
  readonly fullName: string;
  readonly avatarUrl: string;
  readonly activeRole: PanelRoleId | null;
  readonly activeWorkspaceSection: WorkspaceSectionId | null;
  readonly completedRoles: readonly PanelRoleId[];
  readonly drafts: RoleDrafts;
  readonly draftLastSavedAt: Partial<Record<PanelRoleId, string>>;
  readonly roleData: RoleSubmittedData;
  // Dashboard interactive records
  readonly clientProjects: readonly ClientProjectRecord[];
  readonly meetings: readonly PanelMeetingItem[];
  readonly investorMeetings: readonly PanelMeetingItem[];
  readonly landownerProperties: readonly LandownerPropertyRecord[];
  readonly landownerLegalDossier: LandownerLegalDossierData;
  readonly legalDossierSubmitted: boolean;
  readonly proposalStatuses: Readonly<
    Record<string, 'accepted' | 'negotiating'>
  >;
  readonly investorShortlistIds: readonly string[];
  readonly designerAppliedCallIds: readonly string[];
  readonly studentRegisteredVisitIds: readonly string[];
  readonly visitorSavedIds: readonly string[];
  readonly visitorRsvpEventIds: readonly string[];
  readonly notifications: readonly PanelNotificationItem[];
}

const DEFAULT_PANEL_STATE: PanelAccountState = {
  isAuthenticated: false,
  authMethod: 'phone',
  phone: '',
  phoneVerified: false,
  email: '',
  fullName: '',
  avatarUrl: '',
  activeRole: null,
  activeWorkspaceSection: null,
  completedRoles: [],
  drafts: {},
  draftLastSavedAt: {},
  roleData: {},
  clientProjects: MOCK_CLIENT_PROJECTS,
  meetings: MOCK_INITIAL_MEETINGS,
  investorMeetings: MOCK_INVESTOR_MEETINGS,
  landownerProperties: MOCK_LANDOWNER_PROPERTIES,
  landownerLegalDossier: DEMO_INITIAL_LEGAL_DOSSIER,
  legalDossierSubmitted: false,
  proposalStatuses: {},
  investorShortlistIds: [],
  designerAppliedCallIds: [],
  studentRegisteredVisitIds: [],
  visitorSavedIds: MOCK_VISITOR_SAVED_ITEMS.map((item) => item.id),
  visitorRsvpEventIds: [],
  notifications: MOCK_INITIAL_NOTIFICATIONS,
};

let storeHydrated = false;
let currentState: PanelAccountState = DEFAULT_PANEL_STATE;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function persistState(next: PanelAccountState): void {
  currentState = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PANEL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore restricted storage environments
    }
  }
  emit();
}

export function hydratePanelStore(): void {
  if (storeHydrated || typeof window === 'undefined') return;
  storeHydrated = true;
  try {
    const raw = window.localStorage.getItem(PANEL_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PanelAccountState>;
    if (parsed && typeof parsed === 'object') {
      currentState = {
        ...DEFAULT_PANEL_STATE,
        ...parsed,
        clientProjects:
          Array.isArray(parsed.clientProjects)
            ? parsed.clientProjects
            : DEFAULT_PANEL_STATE.clientProjects,
        meetings:
          Array.isArray(parsed.meetings)
            ? parsed.meetings
            : DEFAULT_PANEL_STATE.meetings,
        investorMeetings:
          Array.isArray(parsed.investorMeetings)
            ? parsed.investorMeetings
            : DEFAULT_PANEL_STATE.investorMeetings,
        landownerProperties:
          Array.isArray(parsed.landownerProperties)
            ? parsed.landownerProperties
            : DEFAULT_PANEL_STATE.landownerProperties,
        drafts: { ...DEFAULT_PANEL_STATE.drafts, ...(parsed.drafts ?? {}) },
        roleData: {
          ...DEFAULT_PANEL_STATE.roleData,
          ...(parsed.roleData ?? {}),
        },
        landownerLegalDossier: {
          ...DEFAULT_PANEL_STATE.landownerLegalDossier,
          ...(parsed.landownerLegalDossier ?? {}),
        },
      };
      emit();
    }
  } catch {
    // Ignore malformed persisted data
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getClientSnapshot(): PanelAccountState {
  return currentState;
}

function getServerSnapshot(): PanelAccountState {
  return DEFAULT_PANEL_STATE;
}

export function usePanelStore(): {
  readonly state: PanelAccountState;
  readonly isStoreReady: boolean;
} {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    hydratePanelStore();
  }, []);

  return { state, isStoreReady: storeHydrated };
}

/* ============================================================================
   AUTH & MULTI-ROLE REPOSITORY MUTATIONS
   ============================================================================ */

function normalizePhoneDigits(raw: string): string {
  return normalizeDigits(raw).replace(/\D/g, '');
}

/**
 * Authenticates via OTP (phone or email).
 * - If matching the demo existing account (or already has completed roles in localStorage),
 *   returns `{ isExistingUser: true }` so the caller routes straight to `/panel/dashboard`.
 * - Otherwise returns `{ isExistingUser: false }` and routes to `/panel/onboarding/role`.
 */
export function completePanelAuth(params: {
  readonly method: AuthMethod;
  readonly contact: string;
}): { readonly isExistingUser: boolean } {
  hydratePanelStore();

  const trimmed = params.contact.trim();
  const normalizedPhone =
    params.method === 'phone' ? normalizePhoneDigits(trimmed) : '';
  const isDemoExisting =
    (params.method === 'phone' &&
      normalizedPhone === PANEL_DEMO_ACCOUNTS.existingPhone) ||
    (params.method === 'email' &&
      trimmed.toLowerCase() === PANEL_DEMO_ACCOUNTS.existingEmail);

  if (isDemoExisting) {
    persistState({
      ...DEFAULT_PANEL_STATE,
      isAuthenticated: true,
      authMethod: params.method,
      phone: PANEL_DEMO_ACCOUNTS.existingPhone,
      phoneVerified: true,
      email: 'sohrab.mohammadi@example.com',
      fullName: 'سهراب محمدی',
      activeRole: 'client',
      completedRoles: [
        'client',
        'landowner',
        'investor',
        'designer',
        'student',
        'visitor',
      ],
      roleData: {
        client: DEMO_EXISTING_ROLE_DATA.client,
        landowner: DEMO_EXISTING_ROLE_DATA.landowner,
        investor: DEMO_EXISTING_ROLE_DATA.investor,
        designer: DEMO_EXISTING_ROLE_DATA.designer,
        student: DEMO_EXISTING_ROLE_DATA.student,
        visitor: DEMO_EXISTING_ROLE_DATA.visitor,
      },
      drafts: {},
      draftLastSavedAt: {},
    });
    return { isExistingUser: true };
  }

  const alreadyHasSameAccount =
    currentState.completedRoles.length > 0 &&
    ((params.method === 'phone' &&
      normalizePhoneDigits(currentState.phone) === normalizedPhone) ||
      (params.method === 'email' &&
        currentState.email.toLowerCase() === trimmed.toLowerCase()));

  if (alreadyHasSameAccount) {
    persistState({
      ...currentState,
      isAuthenticated: true,
      authMethod: params.method,
      phoneVerified: params.method === 'phone' ? true : currentState.phoneVerified,
    });
    return { isExistingUser: true };
  }

  // Fresh new user -> go to role selection with clean domain lists (populated per role questionnaire)
  persistState({
    ...DEFAULT_PANEL_STATE,
    isAuthenticated: true,
    authMethod: params.method,
    phone: params.method === 'phone' ? trimmed : '',
    phoneVerified: params.method === 'phone',
    email: params.method === 'email' ? trimmed : '',
    fullName: '',
    activeRole: null,
    completedRoles: [],
    drafts: {},
    draftLastSavedAt: {},
    roleData: {},
    clientProjects: [],
    landownerProperties: [],
    meetings: [],
    investorMeetings: [],
    visitorSavedIds: [],
  });
  return { isExistingUser: false };
}

export function signOutPanel(): void {
  persistState({
    ...currentState,
    isAuthenticated: false,
    activeWorkspaceSection: null,
  });
}

export function setActivePanelRole(role: PanelRoleId): void {
  persistState({
    ...currentState,
    activeRole: role,
    activeWorkspaceSection: getDefaultSectionForRole(role),
  });
}

export function setActiveWorkspaceSection(section: WorkspaceSectionId): void {
  persistState({
    ...currentState,
    activeWorkspaceSection: section,
  });
}

export function updatePanelAvatar(avatarUrl: string): void {
  persistState({
    ...currentState,
    avatarUrl,
  });
}

export function updatePanelProfileDetails(params: {
  readonly fullName?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly role?: PanelRoleId;
  readonly rolePatch?: Record<string, unknown>;
}): void {
  const nextRoleData: RoleSubmittedData = { ...currentState.roleData };
  if (params.role && params.rolePatch) {
    const existing = (currentState.roleData[params.role] ?? {}) as Record<
      string,
      unknown
    >;
    nextRoleData[params.role] = {
      ...existing,
      ...params.rolePatch,
    } as never;
  }

  persistState({
    ...currentState,
    fullName:
      typeof params.fullName === 'string'
        ? params.fullName.trim()
        : currentState.fullName,
    email:
      typeof params.email === 'string'
        ? params.email.trim()
        : currentState.email,
    phone:
      typeof params.phone === 'string'
        ? params.phone.trim()
        : currentState.phone,
    roleData: nextRoleData,
  });
}

export function saveRoleDraft<R extends PanelRoleId>(
  role: R,
  partial: Record<string, unknown>
): void {
  const existing = (currentState.drafts[role] ?? {}) as Record<string, unknown>;
  const merged = { ...existing, ...partial };
  persistState({
    ...currentState,
    drafts: {
      ...currentState.drafts,
      [role]: merged,
    },
    draftLastSavedAt: {
      ...currentState.draftLastSavedAt,
      [role]: new Date().toISOString(),
    },
  });
}

export function completeRoleOnboarding<R extends PanelRoleId>(
  role: R,
  finalData: Record<string, unknown>
): void {
  const completedRoles = currentState.completedRoles.includes(role)
    ? currentState.completedRoles
    : [...currentState.completedRoles, role];

  const nextDrafts: RoleDrafts = { ...currentState.drafts };
  delete nextDrafts[role];

  const extractedName =
    typeof finalData.fullName === 'string' && finalData.fullName.trim()
      ? finalData.fullName.trim()
      : typeof finalData.companyName === 'string' && finalData.companyName.trim()
        ? finalData.companyName.trim()
        : currentState.fullName;

  const extractedEmail =
    typeof finalData.email === 'string' && finalData.email.trim()
      ? finalData.email.trim()
      : currentState.email;

  // If client or landowner completed onboarding, ensure their submitted item appears in workspace list
  let nextProperties = currentState.landownerProperties;
  if (role === 'landowner') {
    const province = String(finalData.province ?? '').trim();
    const city = String(finalData.city ?? '').trim();
    const district = String(finalData.district ?? '').trim();
    const area = String(finalData.totalLandAreaSqm ?? '').trim();
    const customId = 'prop-user-primary';
    const existingIdx = nextProperties.findIndex((p) => p.id === customId);
    const existingProp = existingIdx >= 0 ? nextProperties[existingIdx] : undefined;
    const createdRecord: LandownerPropertyRecord = {
      id: customId,
      code: existingProp?.code ?? 'RSM-LND-501',
      title: {
        fa: district ? `ملک ثبت‌شده — ${district}` : 'ملک ثبت‌شده شما',
        en: district ? `Registered Property — ${district}` : 'Your Registered Property',
      },
      location: {
        fa: [province, city, district].filter(Boolean).join('، ') || 'تهران',
        en: [province, city, district].filter(Boolean).join(', ') || 'Tehran',
      },
      province: province || undefined,
      city: city || undefined,
      district: district || undefined,
      areaSqm: area || '450',
      appraisalStatus: existingProp?.appraisalStatus ?? {
        fa: 'در انتظار تکمیل پرونده حقوقی و بازدید کارشناس',
        en: 'Pending Stage-2 legal dossier & site inspection',
      },
      visitSchedule: existingProp?.visitSchedule ?? '1404/09/24 · 10:00',
      legalCompleted:
        existingProp?.legalCompleted ?? currentState.legalDossierSubmitted,
      propertyType: finalData.propertyType ? String(finalData.propertyType) : undefined,
      currentLandUse: finalData.currentLandUse ? String(finalData.currentLandUse) : undefined,
      currentState: finalData.currentState ? String(finalData.currentState) : undefined,
      accessType: finalData.accessType ? String(finalData.accessType) : undefined,
      ownershipStatus: finalData.ownershipStatus ? String(finalData.ownershipStatus) : undefined,
      estimatedValue: finalData.estimatedValue ? String(finalData.estimatedValue) : undefined,
      existingBuiltAreaSqm: finalData.existingBuiltAreaSqm
        ? String(finalData.existingBuiltAreaSqm)
        : undefined,
      existingFloors: finalData.existingFloors ? String(finalData.existingFloors) : undefined,
      notes: finalData.additionalNotes ? String(finalData.additionalNotes) : undefined,
      legalDossier: existingProp?.legalDossier ?? currentState.landownerLegalDossier,
    };
    if (existingIdx >= 0) {
      nextProperties = nextProperties.map((p, i) =>
        i === existingIdx ? createdRecord : p
      );
    } else {
      nextProperties = [createdRecord, ...nextProperties];
    }
  }

  let nextClientProjects = currentState.clientProjects;
  if (role === 'client') {
    const projectCity = String(finalData.projectCity ?? finalData.city ?? '').trim() || 'تهران';
    const projectDistrict = String(finalData.projectDistrict ?? '').trim();
    const projectProvince = String(finalData.projectProvince ?? finalData.province ?? '').trim();
    const projectCountry = String(finalData.projectCountry ?? 'ایران').trim() || 'ایران';
    const services = Array.isArray(finalData.servicesNeeded)
      ? (finalData.servicesNeeded as ClientServiceId[])
      : ['architecturalDesign' as ClientServiceId];
    const customPrjId = 'prj-user-primary';
    const existingIdx = nextClientProjects.findIndex((p) => p.id === customPrjId);
    const existingPrj = existingIdx >= 0 ? nextClientProjects[existingIdx] : undefined;
    const createdProject: ClientProjectRecord = {
      id: customPrjId,
      code: existingPrj?.code ?? 'RSM-PRJ-501',
      title: {
        fa: projectDistrict ? `پروژه معماری — ${projectCity} (${projectDistrict})` : `پروژه معماری — ${projectCity}`,
        en: projectDistrict ? `Architecture Project — ${projectCity} (${projectDistrict})` : `Architecture Project — ${projectCity}`,
      },
      location: {
        fa: [projectCountry, projectProvince, projectCity, projectDistrict].filter(Boolean).join('، '),
        en: [projectCountry, projectProvince, projectCity, projectDistrict].filter(Boolean).join(', '),
      },
      createdAt: existingPrj?.createdAt ?? '1404/09/14',
      status: existingPrj?.status ?? 'under_review',
      progressPercent: existingPrj?.progressPercent ?? 34,
      projectTypes: Array.isArray(finalData.projectTypes)
        ? (finalData.projectTypes as ClientProjectTypeId[])
        : ['residential'],
      projectCountry,
      projectProvince,
      projectCity,
      projectDistrict,
      siteStatus: (finalData.siteStatus as ClientSiteStatusId) || 'landowner',
      landAreaSqm: String(finalData.landAreaSqm ?? '500'),
      targetFloorAreaSqm: finalData.targetFloorAreaSqm ? String(finalData.targetFloorAreaSqm) : undefined,
      targetFloors: finalData.targetFloors ? String(finalData.targetFloors) : undefined,
      propertyState: (finalData.propertyState as ClientPropertyStateId) || 'vacantLand',
      projectStage: (finalData.projectStage as ClientProjectStageId) || 'architecturalDesign',
      servicesNeeded: services,
      startTimeline: (finalData.startTimeline as ClientStartTimeId) || '3months',
      collaborationMode: (finalData.collaborationMode as ClientCollaborationId) || 'directContract',
      budgetRange: (finalData.budgetRange as ClientBudgetId) || 'upTo100b',
      hasPriorArchOrder: (finalData.hasPriorArchOrder as YesNoId) || 'no',
      hasCurrentTeam: (finalData.hasCurrentTeam as YesNoId) || 'no',
      documentsStatus: (finalData.documentsStatus as DocsStatusId) || 'no',
      additionalNotes: finalData.additionalNotes ? String(finalData.additionalNotes) : undefined,
      milestones:
        existingPrj?.milestones ??
        MOCK_CLIENT_MILESTONES.map((m, idx) => ({
          ...m,
          status: idx < 2 ? 'done' : idx === 2 ? 'current' : 'upcoming',
          dateLabel: idx < 2 ? '1404/09/14' : '—',
        })),
      serviceTasks: buildTasksForServices(services),
      deliverables: existingPrj?.deliverables ?? MOCK_CLIENT_DELIVERABLES,
      virtualTourScenes: existingPrj?.virtualTourScenes ?? MOCK_VIRTUAL_TOUR_SCENES,
    };
    if (existingIdx >= 0) {
      nextClientProjects = nextClientProjects.map((p, i) =>
        i === existingIdx ? createdProject : p
      );
    } else {
      nextClientProjects = [createdProject, ...nextClientProjects];
    }
  }

  persistState({
    ...currentState,
    fullName: extractedName,
    email: extractedEmail,
    activeRole: role,
    completedRoles,
    drafts: nextDrafts,
    roleData: {
      ...currentState.roleData,
      [role]: finalData,
    },
    landownerProperties: nextProperties,
    clientProjects: nextClientProjects,
  });
}

function buildTasksForServices(
  services: readonly ClientServiceId[]
): readonly ClientServiceTask[] {
  return services.map((serviceId, index) => {
    const existing = MOCK_CLIENT_SERVICE_TASKS.find(
      (task) => task.serviceId === serviceId
    );
    if (existing) return existing;
    const fallbackStatus: ServiceTaskStatus =
      index === 0 ? 'approved' : index === 1 ? 'in_progress' : 'pending';
    return {
      id: `srv-user-${serviceId}-${index}`,
      serviceId,
      status: fallbackStatus,
      updatedAt: '1404/09/14 · 10:00',
      leadName: { fa: 'تیم فنی رسمان', en: 'Rasman Technical Lead' },
      note: {
        fa: 'بر اساس پرسشنامه پروژه در صف برنامه‌ریزی فنی قرار گرفت.',
        en: 'Queued in technical schedule based on project brief.',
      },
    };
  });
}

/* ============================================================================
   WORKSPACE INTERACTION MUTATIONS (ALL 6 ROLE DASHBOARDS)
   ============================================================================ */

export interface NewClientProjectInput {
  readonly projectTitle?: string;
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
}

export function addClientProject(input: NewClientProjectInput): string {
  const id = `prj-${Date.now()}`;
  const code = `RSM-PRJ-${Math.floor(410 + Math.random() * 580)}`;
  const cityLabel = input.projectCity.trim() || 'تهران';
  const districtLabel = input.projectDistrict.trim();
  const customTitle = input.projectTitle?.trim();
  const fallbackFa = districtLabel
    ? `پروژه جدید — ${cityLabel} (${districtLabel})`
    : `پروژه جدید — ${cityLabel}`;
  const fallbackEn = districtLabel
    ? `New Project — ${cityLabel} (${districtLabel})`
    : `New Project — ${cityLabel}`;
  const loc = [
    input.projectCountry.trim(),
    input.projectProvince.trim(),
    cityLabel,
    districtLabel,
  ]
    .filter(Boolean)
    .join('، ');

  const nextProject: ClientProjectRecord = {
    id,
    code,
    title: {
      fa: customTitle || fallbackFa,
      en: customTitle || fallbackEn,
    },
    location: { fa: loc, en: loc },
    createdAt: '1404/09/14',
    status: 'under_review',
    progressPercent: 18,
    projectTypes: input.projectTypes,
    projectCountry: input.projectCountry,
    projectProvince: input.projectProvince,
    projectCity: input.projectCity,
    projectDistrict: input.projectDistrict,
    siteStatus: input.siteStatus,
    landAreaSqm: input.landAreaSqm,
    targetFloorAreaSqm: input.targetFloorAreaSqm,
    targetFloors: input.targetFloors,
    propertyState: input.propertyState,
    projectStage: input.projectStage,
    servicesNeeded: input.servicesNeeded,
    startTimeline: input.startTimeline,
    collaborationMode: input.collaborationMode,
    budgetRange: input.budgetRange,
    hasPriorArchOrder: input.hasPriorArchOrder ?? 'no',
    hasCurrentTeam: input.hasCurrentTeam ?? 'no',
    documentsStatus: input.documentsStatus ?? 'no',
    additionalNotes: input.additionalNotes,
    milestones: MOCK_CLIENT_MILESTONES.map((m, idx) => ({
      ...m,
      status: idx === 0 ? 'done' : idx === 1 ? 'current' : 'upcoming',
      dateLabel: idx === 0 ? '1404/09/14' : '—',
    })),
    serviceTasks: buildTasksForServices(input.servicesNeeded),
    deliverables: MOCK_CLIENT_DELIVERABLES.slice(0, 1),
    virtualTourScenes: MOCK_VIRTUAL_TOUR_SCENES,
  };

  persistState({
    ...currentState,
    clientProjects: [nextProject, ...currentState.clientProjects],
  });
  return id;
}

export function updateClientProject(
  projectId: string,
  input: NewClientProjectInput
): void {
  const cityLabel = input.projectCity.trim() || 'تهران';
  const districtLabel = input.projectDistrict.trim();
  const customTitle = input.projectTitle?.trim();
  const loc = [
    input.projectCountry.trim(),
    input.projectProvince.trim(),
    cityLabel,
    districtLabel,
  ]
    .filter(Boolean)
    .join('، ');

  const nextProjects = currentState.clientProjects.map((project) => {
    if (project.id !== projectId) return project;
    return {
      ...project,
      title: customTitle
        ? { fa: customTitle, en: customTitle }
        : project.title,
      location: { fa: loc, en: loc },
      projectTypes: input.projectTypes,
      projectCountry: input.projectCountry,
      projectProvince: input.projectProvince,
      projectCity: input.projectCity,
      projectDistrict: input.projectDistrict,
      siteStatus: input.siteStatus,
      landAreaSqm: input.landAreaSqm,
      targetFloorAreaSqm: input.targetFloorAreaSqm,
      targetFloors: input.targetFloors,
      propertyState: input.propertyState,
      projectStage: input.projectStage,
      servicesNeeded: input.servicesNeeded,
      startTimeline: input.startTimeline,
      collaborationMode: input.collaborationMode,
      budgetRange: input.budgetRange,
      hasPriorArchOrder: input.hasPriorArchOrder ?? project.hasPriorArchOrder ?? 'no',
      hasCurrentTeam: input.hasCurrentTeam ?? project.hasCurrentTeam ?? 'no',
      documentsStatus: input.documentsStatus ?? project.documentsStatus ?? 'no',
      additionalNotes: input.additionalNotes,
      serviceTasks: buildTasksForServices(input.servicesNeeded),
    };
  });

  const nextRoleData: RoleSubmittedData = { ...currentState.roleData };
  if (projectId === 'prj-user-primary' && nextRoleData.client) {
    nextRoleData.client = {
      ...nextRoleData.client,
      projectTypes: [...input.projectTypes],
      projectCountry: input.projectCountry,
      projectProvince: input.projectProvince,
      projectCity: input.projectCity,
      projectDistrict: input.projectDistrict,
      siteStatus: input.siteStatus,
      landAreaSqm: input.landAreaSqm,
      targetFloorAreaSqm: input.targetFloorAreaSqm ?? '',
      targetFloors: input.targetFloors ?? '',
      propertyState: input.propertyState,
      projectStage: input.projectStage,
      servicesNeeded: [...input.servicesNeeded],
      startTimeline: input.startTimeline,
      collaborationMode: input.collaborationMode,
      budgetRange: input.budgetRange,
      hasPriorArchOrder: input.hasPriorArchOrder ?? nextRoleData.client.hasPriorArchOrder,
      hasCurrentTeam: input.hasCurrentTeam ?? nextRoleData.client.hasCurrentTeam,
      documentsStatus: input.documentsStatus ?? nextRoleData.client.documentsStatus,
      additionalNotes: input.additionalNotes ?? '',
    };
  }

  persistState({
    ...currentState,
    clientProjects: nextProjects,
    roleData: nextRoleData,
  });
}

export function bookPanelMeeting(meeting: Omit<PanelMeetingItem, 'id' | 'status'>): void {
  const newItem: PanelMeetingItem = {
    ...meeting,
    id: `mtg-${Date.now()}`,
    status: 'pending',
  };
  persistState({
    ...currentState,
    meetings: [newItem, ...currentState.meetings],
  });
}

export function cancelPanelMeeting(id: string): void {
  persistState({
    ...currentState,
    meetings: currentState.meetings.map((m) =>
      m.id === id ? { ...m, status: 'cancelled' } : m
    ),
  });
}

export function bookInvestorMeeting(
  meeting: Omit<PanelMeetingItem, 'id' | 'status'>
): void {
  const newItem: PanelMeetingItem = {
    ...meeting,
    id: `inv-mtg-${Date.now()}`,
    status: 'pending',
  };
  persistState({
    ...currentState,
    investorMeetings: [newItem, ...currentState.investorMeetings],
  });
}

export function cancelInvestorMeeting(id: string): void {
  persistState({
    ...currentState,
    investorMeetings: currentState.investorMeetings.map((m) =>
      m.id === id ? { ...m, status: 'cancelled' } : m
    ),
  });
}

export function saveLandownerLegalDossier(data: LandownerLegalDossierData): void {
  persistState({
    ...currentState,
    landownerLegalDossier: data,
    legalDossierSubmitted: true,
    landownerProperties: currentState.landownerProperties.map((prop, index) =>
      index === 0 ? { ...prop, legalCompleted: true, legalDossier: data } : prop
    ),
  });
}

export interface LandownerPropertyPayload {
  readonly title: string;
  readonly location: string;
  readonly areaSqm: string;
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

export function addLandownerProperty(input: LandownerPropertyPayload): string {
  const id = `prop-${Date.now()}`;
  const hasCompleteLegal = Boolean(
    input.legalDossier?.exactAddress?.trim() &&
      input.legalDossier?.postalCode?.trim().length === 10
  );
  const nextRecord: LandownerPropertyRecord = {
    id,
    code: `RSM-LND-${Math.floor(510 + Math.random() * 480)}`,
    title: { fa: input.title, en: input.title },
    location: { fa: input.location, en: input.location },
    province: input.province,
    city: input.city,
    district: input.district,
    areaSqm: input.areaSqm,
    appraisalStatus: hasCompleteLegal
      ? {
          fa: 'پرونده کامل ثبت شد — در صف کارشناسی فنی',
          en: 'Full dossier submitted — queued for technical appraisal',
        }
      : {
          fa: 'ثبت اولیه شد — در انتظار تکمیل پرونده حقوقی',
          en: 'Registered — awaiting legal dossier completion',
        },
    visitSchedule: '1404/09/28 · 11:30',
    legalCompleted: hasCompleteLegal,
    propertyType: input.propertyType,
    currentLandUse: input.currentLandUse,
    currentState: input.currentState,
    accessType: input.accessType,
    ownershipStatus: input.ownershipStatus,
    estimatedValue: input.estimatedValue,
    existingBuiltAreaSqm: input.existingBuiltAreaSqm,
    existingFloors: input.existingFloors,
    notes: input.notes,
    legalDossier: input.legalDossier,
  };
  persistState({
    ...currentState,
    landownerProperties: [nextRecord, ...currentState.landownerProperties],
  });
  return id;
}

export function updateLandownerProperty(
  propertyId: string,
  input: LandownerPropertyPayload
): void {
  const hasCompleteLegal = Boolean(
    input.legalDossier?.exactAddress?.trim() &&
      input.legalDossier?.postalCode?.trim().length === 10
  );
  persistState({
    ...currentState,
    landownerProperties: currentState.landownerProperties.map((prop) => {
      if (prop.id !== propertyId) return prop;
      return {
        ...prop,
        title: { fa: input.title, en: input.title },
        location: { fa: input.location, en: input.location },
        province: input.province,
        city: input.city,
        district: input.district,
        areaSqm: input.areaSqm,
        propertyType: input.propertyType,
        currentLandUse: input.currentLandUse,
        currentState: input.currentState,
        accessType: input.accessType,
        ownershipStatus: input.ownershipStatus,
        estimatedValue: input.estimatedValue,
        existingBuiltAreaSqm: input.existingBuiltAreaSqm,
        existingFloors: input.existingFloors,
        notes: input.notes,
        legalDossier: input.legalDossier ?? prop.legalDossier,
        legalCompleted: hasCompleteLegal ? true : prop.legalCompleted,
      };
    }),
  });
}

export function respondToLandownerProposal(
  proposalId: string,
  status: 'accepted' | 'negotiating'
): void {
  persistState({
    ...currentState,
    proposalStatuses: {
      ...currentState.proposalStatuses,
      [proposalId]: status,
    },
  });
}

export function cancelLandownerProposalNegotiation(proposalId: string): void {
  const nextStatuses = { ...currentState.proposalStatuses };
  delete nextStatuses[proposalId];
  persistState({
    ...currentState,
    proposalStatuses: nextStatuses,
  });
}

export function toggleInvestorOpportunity(opportunityId: string): void {
  const exists = currentState.investorShortlistIds.includes(opportunityId);
  persistState({
    ...currentState,
    investorShortlistIds: exists
      ? currentState.investorShortlistIds.filter((id) => id !== opportunityId)
      : [...currentState.investorShortlistIds, opportunityId],
  });
}

export function updateDesignerLinks(links: {
  readonly portfolioUrl: string;
  readonly websiteUrl: string;
}): void {
  const currentDesigner =
    currentState.roleData.designer ?? DEMO_EXISTING_ROLE_DATA.designer;
  persistState({
    ...currentState,
    roleData: {
      ...currentState.roleData,
      designer: {
        ...currentDesigner,
        portfolioUrl: links.portfolioUrl,
        websiteUrl: links.websiteUrl,
      },
    },
  });
}

export function toggleDesignerCallApplication(callId: string): void {
  const exists = currentState.designerAppliedCallIds.includes(callId);
  persistState({
    ...currentState,
    designerAppliedCallIds: exists
      ? currentState.designerAppliedCallIds.filter((id) => id !== callId)
      : [...currentState.designerAppliedCallIds, callId],
  });
}

export function toggleStudentVisitRegistration(visitId: string): void {
  const exists = currentState.studentRegisteredVisitIds.includes(visitId);
  persistState({
    ...currentState,
    studentRegisteredVisitIds: exists
      ? currentState.studentRegisteredVisitIds.filter((id) => id !== visitId)
      : [...currentState.studentRegisteredVisitIds, visitId],
  });
}

export function removeVisitorSavedItem(itemId: string): void {
  persistState({
    ...currentState,
    visitorSavedIds: currentState.visitorSavedIds.filter((id) => id !== itemId),
  });
}

export function restoreVisitorSavedItems(): void {
  persistState({
    ...currentState,
    visitorSavedIds: MOCK_VISITOR_SAVED_ITEMS.map((item) => item.id),
  });
}

export function toggleVisitorEventRsvp(eventId: string): void {
  const exists = currentState.visitorRsvpEventIds.includes(eventId);
  persistState({
    ...currentState,
    visitorRsvpEventIds: exists
      ? currentState.visitorRsvpEventIds.filter((id) => id !== eventId)
      : [...currentState.visitorRsvpEventIds, eventId],
  });
}

export function markAllNotificationsRead(): void {
  persistState({
    ...currentState,
    notifications: currentState.notifications.map((n) => ({ ...n, read: true })),
  });
}

export function getDefaultStepDraftValues(
  role: PanelRoleId,
  state: PanelAccountState
): Record<string, unknown> {
  const submitted = (state.roleData[role] ?? {}) as Record<string, unknown>;
  const draft = (state.drafts[role] ?? {}) as Record<string, unknown>;
  const baseIdentity = {
    entityType: 'individual',
    fullName: state.fullName || '',
    phone: state.phone || '',
    email: state.email || '',
    province: '',
    city: '',
    companyName: '',
    nationalId: '',
    representativeName: '',
  };

  if (role === 'client' || role === 'investor' || role === 'landowner') {
    return { ...baseIdentity, ...submitted, ...draft };
  }
  if (role === 'designer') {
    return {
      entityType: 'individual',
      fullName: state.fullName || '',
      softwares: [],
      softwareProficiency: {},
      specialties: [],
      ...submitted,
      ...draft,
    };
  }
  if (role === 'student') {
    return {
      fullName: state.fullName || '',
      softwares: [],
      softwareProficiency: {},
      skillNeeds: [],
      visitTopics: [],
      visitLocations: [],
      specialtyInterests: [],
      ...submitted,
      ...draft,
    };
  }
  return {
    fullName: state.fullName || '',
    architectureInterests: [],
    motivations: [],
    ...submitted,
    ...draft,
  };
}
