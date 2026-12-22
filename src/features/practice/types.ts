import type { PracticeResult } from './api';

export type ExerciseProps = {
  /** Chamado quando a pessoa conclui o exercício. */
  onFinish: (result: PracticeResult) => void;
  saving: boolean;
};
