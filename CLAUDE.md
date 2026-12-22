# Well Bell

@AGENTS.md

## Contexto

App de manifestação e positividade em React Native. A pessoa escreve de 1 a 3 desejos, recebe frases positivas por notificação e ouve uma meditação guiada gerada por IA a partir do desejo dela.

- Idiomas: pt-BR e en desde o início; es depois. Fallback: en.
- Negócio: gastar o mínimo possível. Prefira soluções sem custo fixo.
- Conteúdo dos métodos, afirmações e (no futuro) meditações segue as regras de `docs/pesquisa-manifestacao.md`: sem promessas de resultado, sem culpar a pessoa, sonho junto com o caminho.
- Fase atual: **Fase 2**, aberta pela Gabriella em 22/12/2026 depois da Fase 1 (fundação) completa. Primeiro item: frases positivas por notificação local (`expo-notifications`, sem servidor nem push; `src/features/notifications/`). Ainda NÃO implementar geração de meditação nem assinatura sem ela decidir modelo, voz, custo e o que é pago. Som: só o ambiente da Visualização (`assets/sounds/visualization-ambient.m4a`, gerado por código, sem música de terceiros; tocado pelo `expo-audio` em `src/features/practice/ambientSound.ts`). Não descrever o som como "frequência de cura" nem prometer efeito.

## Regras de trabalho

- **Nunca fazer commit, push nem criar branch.** Quem commita é a Gabriella.
- Não rodar comandos de login interativo (`supabase login`, `eas login` etc.). Pedir para ela rodar.
- Nunca colocar chaves no código. Usar `.env` (fora do git). Manter `.env.example` atualizado.
- Antes de instalar uma biblioteca, conferir a compatibilidade com o SDK do Expo (`npx expo install`).
- Todo texto visível vem dos arquivos de tradução (`src/i18n/*.json`). Nada de string fixa na UI.
- Cores, espaçamentos e tipografia vêm dos tokens em `src/theme/`.
- Antes de dar algo por concluído: `npm run typecheck` e `npm run lint`.

## Stack

- Expo SDK 58 + TypeScript, Expo Router, expo-dev-client. O app também roda no Expo Go (`npm run start:go`): só use módulos nativos que vêm no Expo Go. No Expo Go o login social não volta para o app (o esquema `wellbell://` só existe no build)
- Supabase: Auth + Postgres (`@supabase/supabase-js`)
- TanStack Query (dados do servidor), Zustand (estado local), `expo-sqlite/kv-store` (persistência síncrona, em `src/lib/storage.ts`)
- expo-localization + i18next + react-i18next
- Fontes: Fraunces leve (títulos e frases) e DM Sans (interface), pelo `@expo-google-fonts`, carregadas em `app/_layout.tsx`. Ícones: os próprios do Well Bell em `src/components/Glyph.tsx` (react-native-svg, traço fino, temas de céu) para tudo que representa o app; Ionicons (`@expo/vector-icons`) só para controles de interface (fechar, setas). `Icon` aceita os dois
- Visual: fundo em degradê (`Sky`), cards de vidro (`Card`), cristais coloridos (`IconCircle tint`) e a aura (`Aura`), feita só com `backgroundImage` radial e `Animated` do RN, sem bibliotecas nativas. Cores da aura em `src/theme/aura.ts`
- Marca: a Lua-sino (Lua crescente virada para baixo, com uma estrela de badalo). Componente `Logo`; arquivos-fonte em `assets/brand/*.svg`, de onde saem o ícone, o ícone adaptativo do Android e a tela de abertura (`expo-splash-screen`, clara e escura)
- Tema: modo dia (céu de manhã) e modo noite (céu do anoitecer). Segue o aparelho até a pessoa tocar na Lua/Sol da Início; a escolha fica no armazenamento local (`src/store/theme.ts`) e o `useTheme()` já a considera
- ESLint (flat config, `eslint-config-expo`) + Prettier

## Estrutura

```
app/                  rotas do Expo Router (só telas e layouts)
  index.tsx           decide para onde ir (boas-vindas, onboarding ou início)
  (public)/           boas-vindas, login, cadastro, confira seu e-mail
  (onboarding)/       áreas da vida, objetivos, compromisso de dias e horários
  (app)/(tabs)/       abas: início, métodos, meditar, diário e perfil (menu em src/components/TabBar.tsx)
  (app)/method/[id]   detalhe de um método, aberto por cima das abas
  (app)/practice/[id] exercício guiado de um método (salva em practice_sessions)
  (app)/routine       monta a rotina de práticas (profiles.routine)
  (app)/affirmations  afirmações da pessoa + biblioteca por área
  (app)/habits        troca de hábitos: o que deixar, o que fazer no lugar e os dias marcados
  (app)/journal-entry nova anotação ou conquista do Diário
  (app)/vision-board  Vision Board com fotos no Storage privado (bucket vision-board)
  (app)/settings/     objetivos, compromisso e horários editados pelo Perfil; excluir conta (função delete_my_account)
  auth/callback.tsx   destino do link de confirmação do e-mail
  legal/[doc]         privacidade, termos e aviso de bem-estar (textos em i18n legal.*; abre com ou sem conta)
src/
  components/         componentes de UI compartilhados (usam os tokens do tema)
  features/           uma pasta por funcionalidade
    auth/
    notifications/    frases positivas agendadas nos horários da pessoa (7 dias à frente, reagenda ao abrir)
    onboarding/
    profile/
    wishes/
  lib/                cliente Supabase, QueryClient
  i18n/               configuração do i18next, pt-BR.json, en.json
  store/              stores do Zustand
  theme/              tokens de cor, espaçamento e tipografia (claro/escuro)
docs/                 pesquisas e decisões de produto
scripts/build-site.mjs gera o site público (privacidade, termos, bem-estar, excluir conta) a partir de src/i18n + scripts/site/strings.json; GitHub Pages via .github/workflows/site.yml
supabase/
  migrations/         migrations SQL (estrutura da Supabase CLI)
```

Alias de import: `@/*` → `src/*`.

As áreas do app são separadas com `Stack.Protected` em `app/_layout.tsx`, a partir do `useAuthState()`.

## Comandos

```bash
npm start             # Metro para o dev client
npm run start:go      # Metro para o Expo Go (ex.: testar no iPhone)
npm run ios           # dev build local no iOS (precisa de macOS)
npm run android       # dev build local no Android
# Mudou app.json (ícone, splash, plugins, permissões)? Antes do build, regenere android/ (pasta gerada, fora do git):
npx expo prebuild --platform android --clean
npm run typecheck
npm run lint
npm run format
npm run db:push       # aplica as migrations no projeto Supabase linkado
npm run db:types      # regenera src/lib/database.types.ts a partir do banco
npm run site:build    # gera o site em site-dist/ (usa EXPO_PUBLIC_SUPPORT_EMAIL do .env)
```
