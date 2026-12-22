export const commitmentOptions = [7, 21, 30] as const;
export type CommitmentDays = (typeof commitmentOptions)[number];

/** Data de hoje no fuso do aparelho, no formato do Postgres (AAAA-MM-DD). */
export function todayLocalDate(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
