import { parseIsoDate } from './dates';

export function ageYears(birthDate: string | null, now: Date): number | null {
  const birth = parseIsoDate(birthDate);
  if (!birth || !Number.isFinite(now.getTime())) return null;
  const year = now.getFullYear();
  const age = year - birth.year - (now.getMonth() + 1 < birth.month || (now.getMonth() + 1 === birth.month && now.getDate() < birth.day) ? 1 : 0);
  return age >= 0 ? age : null;
}
