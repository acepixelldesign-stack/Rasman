'use client';

import type { ComponentType } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CalendarDays,
  Clock,
  Compass,
  Eye,
  FileBarChart2,
  FileCheck2,
  FileText,
  GraduationCap,
  Handshake,
  Landmark,
  Layers,
  MapPin,
  MapPinned,
  TrendingUp,
  UserCog,
} from 'lucide-react';
import type { PanelRoleId } from '@/lib/panel/config/roles';
import type { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import type { WorkspaceSectionId } from '@/lib/panel/store/panel-store';
import { cn } from '@/lib/utils';

export interface WorkspaceNavEntry {
  readonly id: WorkspaceSectionId;
  readonly label: string;
  readonly icon: ComponentType<{
    className?: string;
    'aria-hidden'?: boolean | 'true' | 'false';
  }>;
}

export function RoleSwitchIcon({
  role,
  className,
}: {
  readonly role: PanelRoleId;
  readonly className?: string;
}) {
  const iconClass = cn('h-4 w-4 shrink-0', className);
  switch (role) {
    case 'client':
      return <Building2 className={iconClass} aria-hidden="true" />;
    case 'landowner':
      return <MapPinned className={iconClass} aria-hidden="true" />;
    case 'investor':
      return <Landmark className={iconClass} aria-hidden="true" />;
    case 'designer':
      return <Compass className={iconClass} aria-hidden="true" />;
    case 'student':
      return <GraduationCap className={iconClass} aria-hidden="true" />;
    case 'visitor':
      return <Eye className={iconClass} aria-hidden="true" />;
  }
}

export function getRoleNavItems(
  role: PanelRoleId,
  nav: ReturnType<typeof getPanelDictionary>['workspace']['nav']
): readonly WorkspaceNavEntry[] {
  const accountEntry: WorkspaceNavEntry = {
    id: 'accountInfo',
    label: nav.accountInfo,
    icon: UserCog,
  };
  const notificationsEntry: WorkspaceNavEntry = {
    id: 'notifications',
    label: nav.notifications,
    icon: Bell,
  };

  switch (role) {
    case 'client':
      return [
        accountEntry,
        { id: 'timeline', label: nav.timeline, icon: Clock },
        { id: 'deliverables', label: nav.deliverables, icon: FileText },
        { id: 'virtualTour', label: nav.virtualTour, icon: Eye },
        { id: 'meetings', label: nav.meetings, icon: Calendar },
        notificationsEntry,
      ];
    case 'landowner':
      return [
        accountEntry,
        { id: 'properties', label: nav.properties, icon: Building2 },
        { id: 'legalDossier', label: nav.legalDossier, icon: FileCheck2 },
        { id: 'proposals', label: nav.proposals, icon: Handshake },
        notificationsEntry,
      ];
    case 'investor':
      return [
        accountEntry,
        { id: 'profile', label: nav.profile, icon: TrendingUp },
        { id: 'opportunities', label: nav.opportunities, icon: Compass },
        { id: 'feasibility', label: nav.feasibility, icon: FileBarChart2 },
        notificationsEntry,
      ];
    case 'designer':
      return [
        accountEntry,
        { id: 'skillsMatrix', label: nav.skillsMatrix, icon: Layers },
        { id: 'calls', label: nav.calls, icon: Briefcase },
        notificationsEntry,
      ];
    case 'student':
      return [
        accountEntry,
        { id: 'learningPath', label: nav.learningPath, icon: GraduationCap },
        { id: 'scientificVisits', label: nav.scientificVisits, icon: MapPin },
        notificationsEntry,
      ];
    case 'visitor':
      return [
        accountEntry,
        { id: 'savedLibrary', label: nav.savedLibrary, icon: Bookmark },
        { id: 'eventsCalendar', label: nav.eventsCalendar, icon: CalendarDays },
        notificationsEntry,
      ];
  }
}
