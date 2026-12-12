'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PANEL_ROUTES } from '@/lib/panel/config/roles';
import { usePanelStore } from '@/lib/panel/store/panel-store';
import { PanelSkeletonBlock } from '@/components/panel/panel-ui';

/**
 * Smart entry router for `/panel`:
 * - Unauthenticated -> `/panel/auth`
 * - Authenticated without a completed role -> `/panel/onboarding/role`
 * - Authenticated with an active/completed role -> `/panel/dashboard`
 */
export function UserPanelStage() {
  const router = useRouter();
  const { state, isStoreReady } = usePanelStore();

  useEffect(() => {
    if (!isStoreReady) return;
    if (!state.isAuthenticated) {
      router.replace(PANEL_ROUTES.auth);
      return;
    }
    if (state.completedRoles.length === 0) {
      router.replace(PANEL_ROUTES.roleSelect);
      return;
    }
    router.replace(PANEL_ROUTES.dashboard);
  }, [isStoreReady, state.isAuthenticated, state.completedRoles.length, router]);

  return (
    <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full items-center justify-center p-6 desktop:p-12">
      <div className="w-full max-w-xl">
        <PanelSkeletonBlock rows={3} />
      </div>
    </div>
  );
}
