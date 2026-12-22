import { useTranslation } from 'react-i18next';

import { ComingSoon } from '@/components';

export default function Meditate() {
  const { t } = useTranslation();
  return (
    <ComingSoon
      title={t('tabs.meditate')}
      description={t('comingSoon.meditate')}
      icon="moonBreath"
    />
  );
}
