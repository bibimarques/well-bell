/** As três perguntas da revisão da noite, na ordem em que ficam salvas em `entries`. */
export const reviewQuestions = ['automatic', 'tomorrow', 'good'] as const;
export type ReviewQuestion = (typeof reviewQuestions)[number];
