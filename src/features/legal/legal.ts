/** Documentos legais mostrados no app (textos em src/i18n, chaves legal.<doc>). */
export const legalDocs = ['privacy', 'terms', 'wellbeing'] as const;
export type LegalDoc = (typeof legalDocs)[number];

export function isLegalDoc(value: unknown): value is LegalDoc {
  return typeof value === 'string' && (legalDocs as readonly string[]).includes(value);
}

/** Data da última mudança nos textos de privacidade e termos. Atualize ao mudar o conteúdo. */
export const LEGAL_UPDATED_ON = '2026-12-22';

/** E-mail de contato da política e dos termos (EXPO_PUBLIC_SUPPORT_EMAIL no .env). */
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim() || null;

export type LegalSection = { title: string; body: string };
