/** User-chosen phone settings: display name and the SIM number Android reports. */

/** A display name: trimmed, 1-40 characters. Empty input clears back to the derived name. */
export function parseDisplayName(value: unknown): string | null | undefined {
  if (typeof value !== "string") return undefined;
  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return null;
  if ([...name].length > 40) return undefined;
  // The name is written into Android settings through adb shell; keep shell metacharacters out.
  if (/["'`$\\;&|<>()\n\r]/.test(name)) return undefined;
  return name;
}

/**
 * The number the emulator reports as its own (emulator -phone-number).
 * Digits with an optional leading +, 7-15 digits. Empty input clears it.
 * This is only what Android reports; it is not a real line.
 */
export function parseSimNumber(value: unknown): string | null | undefined {
  if (typeof value !== "string") return undefined;
  const number = value.trim().replace(/[\s()-]/g, "");
  if (!number) return null;
  if (!/^\+?\d{7,15}$/.test(number)) return undefined;
  return number;
}

/** Defaults for a new phone: Arabic (Yemen), Aden time and GPS. NULL columns mean these. */
export const DEFAULT_LOCALE = "ar-YE";
export const DEFAULT_TIMEZONE = "Asia/Aden";
export const DEFAULT_GEO = { lat: 12.7855, lng: 45.0187 };

export const LOCALES = [
  { id: "ar-YE", label: "العربية (اليمن)" },
  { id: "ar-SA", label: "العربية (السعودية)" },
  { id: "ar-EG", label: "العربية (مصر)" },
  { id: "ar-AE", label: "العربية (الإمارات)" },
  { id: "ar", label: "العربية" },
  { id: "en-US", label: "English (US)" },
] as const;

export const TIMEZONES = [
  { id: "Asia/Aden", label: "عدن (اليمن)" },
  { id: "Asia/Riyadh", label: "الرياض" },
  { id: "Asia/Dubai", label: "دبي" },
  { id: "Africa/Cairo", label: "القاهرة" },
  { id: "Asia/Qatar", label: "الدوحة" },
  { id: "Asia/Kuwait", label: "الكويت" },
  { id: "Europe/London", label: "لندن" },
  { id: "America/New_York", label: "نيويورك" },
] as const;

/** Preset GPS cities; the user may also type custom coordinates. */
export const GEO_PRESETS = [
  { id: "aden", label: "عدن", lat: 12.7855, lng: 45.0187 },
  { id: "sanaa", label: "صنعاء", lat: 15.3694, lng: 44.191 },
  { id: "taiz", label: "تعز", lat: 13.5795, lng: 44.0209 },
  { id: "hodeidah", label: "الحديدة", lat: 14.7979, lng: 42.9545 },
  { id: "mukalla", label: "المكلا", lat: 14.5425, lng: 49.1243 },
  { id: "riyadh", label: "الرياض", lat: 24.7136, lng: 46.6753 },
  { id: "cairo", label: "القاهرة", lat: 30.0444, lng: 31.2357 },
  { id: "dubai", label: "دبي", lat: 25.2048, lng: 55.2708 },
] as const;

export function parseLocale(value: unknown): string | undefined {
  return typeof value === "string" && LOCALES.some(locale => locale.id === value) ? value : undefined;
}

export function parseTimezone(value: unknown): string | undefined {
  return typeof value === "string" && TIMEZONES.some(zone => zone.id === value) ? value : undefined;
}

/** A coordinate pair from form strings: lat -90..90, lng -180..180. */
export function parseGeo(latValue: unknown, lngValue: unknown): { lat: number; lng: number } | undefined {
  if (typeof latValue !== "string" || typeof lngValue !== "string") return undefined;
  const lat = Number(latValue.trim()), lng = Number(lngValue.trim());
  if (!latValue.trim() || !lngValue.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return undefined;
  return { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
}

/** The identity payload the server sends the runner on /boot and /settings. */
export type PhoneIdentity = {
  phoneNumber: string | null;
  deviceName: string;
  locale: string;
  timezone: string;
  geoLat: number;
  geoLng: number;
};

export function phoneIdentity(row: {
  display_name?: string | null; sim_number?: string | null; locale?: string | null;
  timezone?: string | null; geo_lat?: number | null; geo_lng?: number | null;
}, derivedName: string): PhoneIdentity {
  return {
    phoneNumber: row.sim_number ?? null,
    deviceName: row.display_name || derivedName,
    locale: parseLocale(row.locale ?? "") ?? DEFAULT_LOCALE,
    timezone: parseTimezone(row.timezone ?? "") ?? DEFAULT_TIMEZONE,
    geoLat: typeof row.geo_lat === "number" ? row.geo_lat : DEFAULT_GEO.lat,
    geoLng: typeof row.geo_lng === "number" ? row.geo_lng : DEFAULT_GEO.lng,
  };
}
