import { router } from 'expo-router';
import { Trans } from 'react-i18next';

import { AppText } from '@/components';
import { fontFamilies } from '@/theme';

import type { LegalDoc } from './legal';

function DocLink({ doc, children }: { doc: LegalDoc; children?: React.ReactNode }) {
  return (
    <AppText
      variant="caption"
      color="primary"
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc } })}
      style={{ fontFamily: fontFamilies.sansSemiBold }}
    >
      {children}
    </AppText>
  );
}

/** "Ao criar a conta, você concorda com os Termos e a Política de privacidade", com links. */
export function LegalNotice() {
  return (
    <AppText variant="caption" color="textMuted" align="center">
      <Trans
        i18nKey="legal.signUpNotice"
        components={{ terms: <DocLink doc="terms" />, privacy: <DocLink doc="privacy" /> }}
      />
    </AppText>
  );
}
