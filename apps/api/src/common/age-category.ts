export const AGE_CATEGORIES = ['U16', 'U18', 'U21', 'U23', 'ADULT'] as const;
export type AgeCategory = (typeof AGE_CATEGORIES)[number];

/**
 * Age category by birth year (World Athletics convention):
 * age = eventYear - birthYear.
 *   U16: <=15, U18: <=17, U21: <=20, U23: <=22, otherwise ADULT.
 * Thresholds are defined solely here.
 */
export function ageCategory(birthDate: Date | string, onDate: Date | string = new Date()): AgeCategory {
  const age = new Date(onDate).getUTCFullYear() - new Date(birthDate).getUTCFullYear();
  if (age <= 15) return 'U16';
  if (age <= 17) return 'U18';
  if (age <= 20) return 'U21';
  if (age <= 22) return 'U23';
  return 'ADULT';
}

function matchSingleCategoryText(text: string): AgeCategory | null {
  const s = text.toUpperCase();
  if (/\bU1[246]\b|201[1234]/.test(s)) return 'U16';
  if (/\bU18\b|2009|2010/.test(s)) return 'U18';
  if (/\bU23\b|МОЛОД/.test(s)) return 'U23';
  if (/\bU2[01]\b|ЮНІОР/.test(s)) return 'U21';
  if (/\bADULT\b|ДОРОСЛ|ЧОЛОВІК|ЖІНК|ЖІНОК|\bMEN\b|\bWOMEN\b/.test(s)) return 'ADULT';
  if (/ЮНАК|ДІВЧАТ/.test(s)) return 'U18';
  return null;
}

/**
 * Normalizes an arbitrary category label from protocols (e.g. "Юніори U20", "Юнаки U16", "Чоловіки")
 * to a canonical AgeCategory value ('U16' | 'U18' | 'U21' | 'U23' | 'ADULT').
 */
export function normalizeAgeCategoryLabel(raw?: string, fallbackTitle?: string): AgeCategory {
  if (raw) {
    const fromRaw = matchSingleCategoryText(raw);
    if (fromRaw) return fromRaw;
  }
  if (fallbackTitle) {
    const fromTitle = matchSingleCategoryText(fallbackTitle);
    if (fromTitle) return fromTitle;
  }
  return 'U18';
}
