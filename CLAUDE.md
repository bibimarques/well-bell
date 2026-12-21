# Well Bell

@AGENTS.md

## Contexto

App de manifestação e positividade em React Native. A pessoa escreve de 1 a 3 desejos, recebe frases positivas por notificação e ouve uma meditação guiada gerada por IA a partir do desejo dela.

- Idiomas: pt-BR e en desde o início; es depois. Fallback: en.
- Negócio: gastar o mínimo possível. Prefira soluções sem custo fixo.
- Fase atual: **Fase 1 (fundação)**. Ainda NÃO implementar geração de meditação, áudio, notificações nem assinatura.

## Regras de trabalho

- **Nunca fazer commit, push nem criar branch.** Quem commita é a Gabriella.
- Não rodar comandos de login interativo (`supabase login`, `eas login` etc.). Pedir para ela rodar.
- Nunca colocar chaves no código. Usar `.env` (fora do git). Manter `.env.example` atualizado.
- Antes de instalar uma biblioteca, conferir a compatibilidade com o SDK do Expo (`npx expo install`).
- Todo texto visível vem dos arquivos de tradução (`src/i18n/*.json`). Nada de string fixa na UI.
- Cores, espaçamentos e tipografia vêm dos tokens em `src/theme/`.
- Antes de dar algo por concluído: `npm run typecheck` e `npm run lint`.

## Stack

- Expo SDK 58 + TypeScript, Expo Router, expo-dev-client (sem Expo Go, porque o app usa módulos nativos como o MMKV)
- Supabase: Auth + Postgres (`@supabase/supabase-js`)
- TanStack Query (dados do servidor), Zustand (estado local), react-native-mmkv v4 (persistência; usa `createMMKV()` e precisa de `react-native-nitro-modules`)
- expo-localization + i18next + react-i18next
- ESLint (flat config, `eslint-config-expo`) + Prettier

## Estrutura

```
app/                  rotas do Expo Router (só telas e layouts)
src/
  features/           uma pasta por funcionalidade
    auth/
    onboarding/
    wishes/
  lib/                cliente Supabase, QueryClient
  i18n/               configuração do i18next, pt-BR.json, en.json
  store/              stores do Zustand
  theme/              tokens de cor, espaçamento e tipografia (claro/escuro)
supabase/
  migrations/         migrations SQL (estrutura da Supabase CLI)
```

Alias de import: `@/*` → `src/*`.

## Comandos

```bash
npm start             # Metro para o dev client
npm run ios           # dev build local no iOS (precisa de macOS)
npm run android       # dev build local no Android
npm run typecheck
npm run lint
npm run format
```
