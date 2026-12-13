/**
 * Unified logic for comparing athletic results.
 *
 * According to athletics rules:
 * - In track events, manual timing receives a +0.24s adjustment
 *   when comparing marks and building rankings.
 * - In track events, a lower value is better (faster).
 * - In field events (jumps, throws) and combined events, a higher value is better.
 */

export function getComparableValue(
  value: number | undefined | null,
  type: string = 'time',
  timing?: 'manual' | 'electronic' | string,
): number {
  if (value === undefined || value === null) return type === 'time' ? Infinity : -Infinity;
  if (type === 'time') {
    if (timing === 'manual' && typeof value === 'number') {
      return Math.round((value + 0.24) * 100) / 100;
    }
    return value;
  }
  return value;
}

export function isBetterMark(
  type: string = 'time',
  a: { value?: number | null; timing?: string },
  b: { value?: number | null; timing?: string },
): boolean {
  if (a.value === undefined || a.value === null) return false;
  if (b.value === undefined || b.value === null) return true;

  if (type === 'time') {
    const valA = getComparableValue(a.value, 'time', a.timing);
    const valB = getComparableValue(b.value, 'time', b.timing);
    if (Math.abs(valA - valB) > 0.0001) {
      return valA < valB;
    }
    // When adjusted times are equal, electronic timing takes precedence
    return a.timing === 'electronic' && b.timing !== 'electronic';
  }

  return (a.value ?? 0) > (b.value ?? 0);
}

export function pickBestMark<T extends { value?: number | null; timing?: string }>(
  list: T[],
  type: string = 'time',
): T | null {
  if (!list || list.length === 0) return null;
  return list.reduce<T | null>((acc, item) => {
    if (!acc) return item;
    return isBetterMark(type, item, acc) ? item : acc;
  }, null);
}
