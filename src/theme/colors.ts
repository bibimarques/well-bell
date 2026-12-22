export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  /** Fundo das telas */
  background: string;
  /** Cards e superfícies elevadas */
  surface: string;
  /** Superfícies discretas (inputs, botões secundários) */
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  /** Rosa: ação principal */
  primary: string;
  onPrimary: string;
  /** Degradê dos botões principais, chips selecionados e aba ativa: pastel, com texto escuro. */
  buttonStart: string;
  buttonEnd: string;
  onButton: string;
  /** Rosa bem claro: fundo do item ativo, ícones em círculo, tags */
  primarySoft: string;
  onPrimarySoft: string;
  /** Lilás: apoio e fundos suaves */
  secondary: string;
  onSecondary: string;
  secondarySoft: string;
  /** Destaques suaves (ex.: afirmação do dia) */
  accent: string;
  onAccent: string;
  /** Céu do topo das telas: lilás que desbota para rosa e depois para o fundo */
  skyTop: string;
  skyMiddle: string;
  /** Fundo das telas: degradê de cima (lilás) para baixo (pêssego), passando pelo rosa. */
  backdropTop: string;
  backdropMiddle: string;
  backdropBottom: string;
  /** Cards de vidro: branco translúcido com borda clara e sombra suave. */
  glass: string;
  glassStrong: string;
  /** Vidro bem transparente do menu flutuante: o conteúdo aparece por trás. */
  glassClear: string;
  glassBorder: string;
  glassShadow: string;
  /** Lua e estrelinhas do céu */
  moon: string;
  star: string;
  success: string;
  error: string;
};

/** Céu de manhã: lilás claro em cima, rosa e pêssego no horizonte, texto em ameixa escura. */
const day: ThemeColors = {
  background: '#FBF4F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F4EAF2',
  border: '#E8DAE6',
  text: '#2B2140',
  textMuted: '#655A7A',
  primary: '#A8467E',
  onPrimary: '#FFFFFF',
  buttonStart: '#F6B8D3',
  buttonEnd: '#CDBBF6',
  onButton: '#2B2140',
  primarySoft: '#F6DDEA',
  onPrimarySoft: '#7E3561',
  secondary: '#7A62B0',
  onSecondary: '#FFFFFF',
  secondarySoft: '#EEE6FA',
  accent: '#F6DDEA',
  onAccent: '#7E3561',
  skyTop: '#E4D9F7',
  skyMiddle: '#F6DDEA',
  backdropTop: '#E3D8F8',
  backdropMiddle: '#F7E3EE',
  backdropBottom: '#FFEBDD',
  glass: 'rgba(255, 255, 255, 0.55)',
  glassStrong: 'rgba(255, 255, 255, 0.8)',
  glassClear: 'rgba(255, 255, 255, 0.66)',
  glassBorder: 'rgba(255, 255, 255, 0.9)',
  glassShadow: 'rgba(110, 80, 140, 0.16)',
  moon: '#FFF8EC',
  star: '#FFFFFF',
  success: '#3F7D5E',
  error: '#B4483D',
};

/** Céu do anoitecer: anil profundo em cima, ameixa e um brilho rosado no horizonte. */
const night: ThemeColors = {
  background: '#1B1530',
  surface: '#2A2142',
  surfaceMuted: '#2F2547',
  border: '#463A62',
  text: '#FBF1EC',
  textMuted: '#C2B4CC',
  primary: '#F59CC4',
  onPrimary: '#2B1F3A',
  buttonStart: '#F59CC4',
  buttonEnd: '#C9B0F5',
  onButton: '#2B1F3A',
  primarySoft: '#3D2A4A',
  onPrimarySoft: '#FFD3E6',
  secondary: '#C9B0F5',
  onSecondary: '#251A3D',
  secondarySoft: '#2E2648',
  accent: '#3D2A4A',
  onAccent: '#FFD3E6',
  skyTop: '#17122A',
  skyMiddle: '#2E1F48',
  backdropTop: '#140F28',
  backdropMiddle: '#2A1C45',
  backdropBottom: '#3B2350',
  glass: 'rgba(255, 255, 255, 0.07)',
  glassStrong: 'rgba(255, 255, 255, 0.13)',
  glassClear: 'rgba(20, 15, 40, 0.6)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  glassShadow: 'rgba(0, 0, 0, 0.35)',
  moon: '#FFF3DC',
  star: '#FFFFFF',
  success: '#9EDDC4',
  error: '#FF9E92',
};

export const colors: Record<ColorScheme, ThemeColors> = { light: day, dark: night };
