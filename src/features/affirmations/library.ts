import { lifeAreas, type LifeArea } from '@/features/onboarding/lifeAreas';

/** Cada área tem 4 afirmações escritas; o texto fica em `affirmations.library.<área>.<n>`. */
export const libraryNumbers = ['1', '2', '3', '4'] as const;
export type LibraryNumber = (typeof libraryNumbers)[number];
export type LibraryKey = `${LifeArea}.${LibraryNumber}`;

export function libraryKey(area: LifeArea, number: LibraryNumber): LibraryKey {
  return `${area}.${number}`;
}

/** Separa "love.1" em área e número; devolve undefined se a chave não existe mais. */
export function parseLibraryKey(key: string | null) {
  if (!key) return undefined;
  const [area, number] = key.split('.');
  const knownArea = lifeAreas.find((item) => item === area);
  const knownNumber = libraryNumbers.find((item) => item === number);
  return knownArea && knownNumber ? { area: knownArea, number: knownNumber } : undefined;
}
