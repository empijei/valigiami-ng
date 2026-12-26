import {
  ClothesStyle,
  Temperature,
  getModifiers,
} from '../data/packing-data.js';

export interface TripConfig {
  temperature: Temperature;
  rain: boolean;
  clothesStyle: ClothesStyle;
  startDate: string; // YYYY-MM-DD or ''
  endDate: string; // YYYY-MM-DD or ''
  modifiers: string[];
}

export const DEFAULT_TRIP_CONFIG: TripConfig = {
  temperature: 'normal',
  rain: false,
  clothesStyle: 'M|F',
  startDate: '',
  endDate: '',
  modifiers: [],
};

const VALID_TEMPS = new Set<Temperature>(['very_cold', 'cold', 'normal', 'hot']);
const VALID_STYLES = new Set<ClothesStyle>(['M', 'F', 'M|F']);
const VALID_MODIFIERS = new Set<string>(getModifiers());
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function normalizeDateString(raw: unknown): string {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return '';
  }
  const trimmed = raw.trim();
  if (DATE_RE.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  const d = String(parsed.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateTripDays(startDate: string, endDate: string): number {
  if (!DATE_RE.test(startDate) || !DATE_RE.test(endDate)) {
    return -1;
  }
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  if (Number.isNaN(startUtc) || Number.isNaN(endUtc)) {
    return -1;
  }
  return Math.round((endUtc - startUtc) / (24 * 3600 * 1000));
}

/**
 * Encodes trip state in the same Base64 JSON tuple format used by the original app:
 * [temperature, rain, clothesStyle, { start, end }, modifiers]
 */
export function encodeTripConfig(config: TripConfig): string {
  const payload = [
    config.temperature,
    config.rain,
    config.clothesStyle,
    { start: config.startDate, end: config.endDate },
    config.modifiers,
  ];
  return btoa(JSON.stringify(payload));
}

export function decodeTripConfig(hash: string): TripConfig {
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!clean) {
    return { ...DEFAULT_TRIP_CONFIG, modifiers: [] };
  }

  try {
    const parsed: unknown = JSON.parse(atob(clean));
    if (!Array.isArray(parsed) || parsed.length < 5) {
      return { ...DEFAULT_TRIP_CONFIG, modifiers: [] };
    }

    const temp = VALID_TEMPS.has(parsed[0] as Temperature)
      ? (parsed[0] as Temperature)
      : DEFAULT_TRIP_CONFIG.temperature;
    const rain = Boolean(parsed[1]);
    const clothesStyle = VALID_STYLES.has(parsed[2] as ClothesStyle)
      ? (parsed[2] as ClothesStyle)
      : DEFAULT_TRIP_CONFIG.clothesStyle;

    const rawDates = parsed[3] as { start?: unknown; end?: unknown } | null;
    const startDate = rawDates ? normalizeDateString(rawDates.start) : '';
    const endDate = rawDates ? normalizeDateString(rawDates.end) : '';

    const rawModifiers = Array.isArray(parsed[4]) ? parsed[4] : [];
    const modifiers = rawModifiers.filter(
      (item): item is string =>
        typeof item === 'string' && VALID_MODIFIERS.has(item),
    );

    return {
      temperature: temp,
      rain,
      clothesStyle,
      startDate,
      endDate,
      modifiers: Array.from(new Set(modifiers)),
    };
  } catch {
    return { ...DEFAULT_TRIP_CONFIG, modifiers: [] };
  }
}

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateString(startDate: string, days: number): string {
  const base = DATE_RE.test(startDate)
    ? (() => {
        const [y, m, d] = startDate.split('-').map(Number);
        return new Date(y, m - 1, d);
      })()
    : new Date();
  base.setDate(base.getDate() + days);
  return formatLocalDate(base);
}
