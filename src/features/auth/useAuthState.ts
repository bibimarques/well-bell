import { useProfile } from '@/features/profile/api';
import { parseTimeWindows } from '@/features/profile/timeWindows';
import { useActiveWishes } from '@/features/wishes/api';
import { useSessionStore } from '@/store/session';

export type AuthStatus =
  'loading' | 'error' | 'signedOut' | 'needsGoals' | 'needsCommitment' | 'needsSchedule' | 'ready';

const onboardingStatuses: readonly AuthStatus[] = [
  'needsGoals',
  'needsCommitment',
  'needsSchedule',
];

export function isOnboardingStatus(status: AuthStatus) {
  return onboardingStatuses.includes(status);
}

/** Decide em que parte do app a pessoa está: deslogada, no onboarding ou no app. */
export function useAuthState() {
  const session = useSessionStore((state) => state.session);
  const initialized = useSessionStore((state) => state.initialized);
  const profile = useProfile();
  const wishes = useActiveWishes();

  let status: AuthStatus;
  if (!initialized) status = 'loading';
  else if (!session) status = 'signedOut';
  else if (profile.isError || wishes.isError) status = 'error';
  else if (profile.isPending || wishes.isPending) status = 'loading';
  else if (wishes.data.length === 0) status = 'needsGoals';
  else if (profile.data.commitment_days == null) status = 'needsCommitment';
  else if (parseTimeWindows(profile.data.time_windows).length === 0) status = 'needsSchedule';
  else status = 'ready';

  const retry = () => {
    void profile.refetch();
    void wishes.refetch();
  };

  return { status, retry };
}
