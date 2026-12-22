import type { IconName } from '@/components';
import { Constants, type Enums } from '@/lib/database.types';
import type { AuraColor } from '@/theme';

export const methodCategories = ['writing', 'visualization', 'voice'] as const;
export type MethodCategory = (typeof methodCategories)[number];

export const methodIds = [
  'method369',
  'scripting',
  'gratitude',
  'visualization',
  'visionBoard',
  'mirror',
  'review',
] as const;
export type MethodId = (typeof methodIds)[number];

/** Todo método tem 4 passos; os textos ficam em `methods.items.<id>.steps.<n>`. */
export const methodSteps = ['1', '2', '3', '4'] as const;

/** Cor de luz de cada tipo de método: tinge os cristais e os blocos de vidro. */
export const methodCategoryAura = {
  writing: 'peach',
  visualization: 'lilac',
  voice: 'pink',
} as const satisfies Record<MethodCategory, AuraColor>;

type Method = { id: MethodId; category: MethodCategory; minutes: number; icon: IconName };

export const methods: readonly Method[] = [
  { id: 'method369', category: 'writing', minutes: 5, icon: 'n369' },
  { id: 'scripting', category: 'writing', minutes: 10, icon: 'quill' },
  { id: 'gratitude', category: 'writing', minutes: 5, icon: 'heartStar' },
  { id: 'visualization', category: 'visualization', minutes: 5, icon: 'eyeStar' },
  { id: 'visionBoard', category: 'visualization', minutes: 20, icon: 'photos' },
  { id: 'mirror', category: 'voice', minutes: 3, icon: 'mirror' },
  { id: 'review', category: 'writing', minutes: 3, icon: 'moonHorizon' },
];

export function findMethod(id: string | undefined) {
  return methods.find((method) => method.id === id);
}

const practiceMethods: readonly string[] = Constants.public.Enums.practice_method;

/** Métodos com exercício guiado no app (o Vision Board entra com o Diário). */
export function hasExercise(id: MethodId): id is Enums<'practice_method'> {
  return practiceMethods.includes(id);
}
