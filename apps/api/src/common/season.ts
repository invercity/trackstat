export interface SeasonSpec {
  year: number;
  indoor: boolean;
  label: string;
}

/**
 * Determines the season from a date and (optionally) competition name:
 * - If the name explicitly mentions "у приміщенні", "манеж", or "різдвяні старти", it is indoor.
 * - If the name explicitly mentions "з метань" or "з кросу", it is outdoor (even in winter/spring).
 * - Otherwise by date: April - October (4..10) = outdoor, November - March (11..12, 1..3) = indoor.
 *   November and December of the current calendar year belong to the next year's season.
 */
export function determineSeason(
  date: Date | string = new Date(),
  competitionName?: string,
): SeasonSpec {
  const d = new Date(date);
  const month = d.getUTCMonth() + 1; // 1 = Jan .. 12 = Dec
  const calYear = d.getUTCFullYear();
  const seasonYear = month >= 11 ? calYear + 1 : calYear;

  let indoor: boolean;
  if (competitionName && /приміщен|манеж|різдвян|indoor/i.test(competitionName)) {
    indoor = true;
  } else if (competitionName && /метан|крос|шосе|марафон|outdoor/i.test(competitionName)) {
    indoor = false;
  } else {
    indoor = month < 4 || month > 10;
  }

  return {
    year: seasonYear,
    indoor,
    label: `${seasonYear}${indoor ? ' (i)' : ''}`,
  };
}

export function isCurrentSeason(
  season: { year: number; indoor: boolean },
  now: Date | string = new Date(),
): boolean {
  const curr = determineSeason(now);
  return season.year === curr.year && season.indoor === curr.indoor;
}
