import { notFound } from 'next/navigation';
import { FramedSection } from '@/components/frame/framed-section';
import { OnboardingWizardStage } from '@/components/panel/onboarding/onboarding-wizard-stage';
import {
  isValidPanelRole,
  PANEL_ROLE_MAP,
} from '@/lib/panel/config/roles';

interface OnboardingStepPageProps {
  readonly params: Promise<{
    readonly role: string;
    readonly step: string;
  }>;
}

export default async function OnboardingStepPage({
  params,
}: OnboardingStepPageProps) {
  const { role, step } = await params;

  if (!isValidPanelRole(role)) {
    notFound();
  }

  const match = /^step-(\d+)$/.exec(step);
  if (!match) {
    notFound();
  }

  const stepNumber = Number.parseInt(match[1], 10);
  const roleConfig = PANEL_ROLE_MAP[role];
  if (stepNumber < 1 || stepNumber > roleConfig.steps.length) {
    notFound();
  }

  return (
    <FramedSection>
      <OnboardingWizardStage role={role} stepNumber={stepNumber} />
    </FramedSection>
  );
}
