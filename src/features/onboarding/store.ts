import { create } from 'zustand';

import type { LifeArea } from './lifeAreas';

type OnboardingState = {
  /** Áreas escolhidas no primeiro passo; só vivem até os objetivos serem salvos. */
  areas: LifeArea[];
  setAreas: (areas: LifeArea[]) => void;
};

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  areas: [],
  setAreas: (areas) => set({ areas }),
}));
