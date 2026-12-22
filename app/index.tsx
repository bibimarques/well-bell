import { Redirect } from 'expo-router';

import { ErrorView, LoadingView } from '@/components';
import { useAuthState } from '@/features/auth/useAuthState';

/** Ponto de entrada: manda cada pessoa para a área certa. */
export default function Index() {
  const { status, retry } = useAuthState();

  switch (status) {
    case 'loading':
      return <LoadingView />;
    case 'error':
      return <ErrorView onRetry={retry} />;
    case 'signedOut':
      return <Redirect href="/welcome" />;
    case 'needsGoals':
      return <Redirect href="/areas" />;
    case 'needsCommitment':
      return <Redirect href="/commitment" />;
    case 'needsSchedule':
      return <Redirect href="/schedule" />;
    case 'ready':
      return <Redirect href="/home" />;
  }
}
