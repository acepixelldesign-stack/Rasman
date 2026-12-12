'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  PANEL_DEMO_ACCOUNTS,
  PANEL_STORAGE_KEY,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import {
  DEMO_EXISTING_ROLE_DATA,
  DEMO_INITIAL_LEGAL_DOSSIER,
  MOCK_INITIAL_MEETINGS,
  MOCK_INITIAL_NOTIFICATIONS,
  MOCK_LANDOWNER_PROPERTIES,
  MOCK_VISITOR_SAVED_ITEMS,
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
  | 'timeline'
  | 'deliverables'
  | 'virtualTour'
  | 'meetings'
  | 'properties'
  | 'legalDossier'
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
      return 'timeline';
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
  readonly meetings: readonly PanelMeetingItem[];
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
  meetings: MOCK_INITIAL_MEETINGS,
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

  // Fresh new user -> go to role selection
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

  // If landowner completed onboarding, ensure their newly submitted property appears in list
  let nextProperties = currentState.landownerProperties;
  if (role === 'landowner') {
    const city = String(finalData.city ?? '').trim();
    const district = String(finalData.district ?? '').trim();
    const area = String(finalData.totalLandAreaSqm ?? '').trim();
    const customId = 'prop-user-primary';
    const existingIdx = nextProperties.findIndex((p) => p.id === customId);
    const createdRecord: LandownerPropertyRecord = {
      id: customId,
      code: 'RSM-LND-501',
      title: {
        fa: district ? `ملک ثبت‌شده — ${district}` : 'ملک ثبت‌شده شما',
        en: district ? `Registered Property — ${district}` : 'Your Registered Property',
      },
      location: {
        fa: [city, district].filter(Boolean).join('، ') || 'تهران',
        en: [city, district].filter(Boolean).join(', ') || 'Tehran',
      },
      areaSqm: area || '450',
      appraisalStatus: {
        fa: 'در انتظار تکمیل پرونده حقوقی و بازدید کارشناس',
        en: 'Pending Stage-2 legal dossier & site inspection',
      },
      visitSchedule: '1404/09/24 · 10:00',
      legalCompleted: currentState.legalDossierSubmitted,
    };
    if (existingIdx >= 0) {
      nextProperties = nextProperties.map((p, i) =>
        i === existingIdx ? createdRecord : p
      );
    } else {
      nextProperties = [createdRecord, ...nextProperties];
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
  });
}

/* ============================================================================
   WORKSPACE INTERACTION MUTATIONS (ALL 6 ROLE DASHBOARDS)
   ============================================================================ */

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

export function saveLandownerLegalDossier(data: LandownerLegalDossierData): void {
  persistState({
    ...currentState,
    landownerLegalDossier: data,
    legalDossierSubmitted: true,
    landownerProperties: currentState.landownerProperties.map((prop, index) =>
      index === 0 ? { ...prop, legalCompleted: true } : prop
    ),
  });
}

export function addLandownerProperty(input: {
  readonly title: string;
  readonly location: string;
  readonly areaSqm: string;
  readonly propertyType?: string;
  readonly currentLandUse?: string;
  readonly currentState?: string;
  readonly accessType?: string;
  readonly ownershipStatus?: string;
  readonly estimatedValue?: string;
  readonly existingBuiltAreaSqm?: string;
  readonly existingFloors?: string;
  readonly notes?: string;
}): void {
  const nextRecord: LandownerPropertyRecord = {
    id: `prop-${Date.now()}`,
    code: `RSM-LND-${Math.floor(510 + Math.random() * 480)}`,
    title: { fa: input.title, en: input.title },
    location: { fa: input.location, en: input.location },
    areaSqm: input.areaSqm,
    appraisalStatus: {
      fa: 'ثبت اولیه شد — در صف کارشناسی فنی',
      en: 'Registered — queued for technical appraisal',
    },
    visitSchedule: '1404/09/28 · 11:30',
    legalCompleted: false,
    propertyType: input.propertyType,
    currentLandUse: input.currentLandUse,
    currentState: input.currentState,
    accessType: input.accessType,
    ownershipStatus: input.ownershipStatus,
    estimatedValue: input.estimatedValue,
    existingBuiltAreaSqm: input.existingBuiltAreaSqm,
    existingFloors: input.existingFloors,
    notes: input.notes,
  };
  persistState({
    ...currentState,
    landownerProperties: [nextRecord, ...currentState.landownerProperties],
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
