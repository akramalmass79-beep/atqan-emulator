/** User-chosen phone settings: display name and the SIM number Android reports. */

/** A display name: trimmed, 1-40 characters. Empty input clears back to the derived name. */
export function parseDisplayName(value: unknown): string | null | undefined {
  if (typeof value !== "string") return undefined;
  const name = value.trim().replace(/\s+/g, " ");
  if (!name) return null;
  if ([...name].length > 40) return undefined;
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
