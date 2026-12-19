/** Opening ask on the first day of the sale (UTC). */
export const SALE_OPENING_USD = 15000;
export const SALE_DAILY_INCREMENT_USD = 1000;
export const SALE_MAX_USD = 75000;
/** 7 December 2026, UTC. */
export const SALE_START_UTC = Date.UTC(2026, 11, 7);

export function getAskingPriceUsd(date = new Date()) {
  const todayUtc = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const elapsedDays = Math.max(
    0,
    Math.floor((todayUtc - SALE_START_UTC) / 86400000)
  );
  const price = SALE_OPENING_USD + elapsedDays * SALE_DAILY_INCREMENT_USD;
  return Math.min(SALE_MAX_USD, price);
}

export function formatUsd(amount) {
  const rounded = Math.round(amount);
  return `$${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

/** Parse user-entered USD text (commas, $, spaces) into a positive integer amount. */
export function parseUsdInput(value) {
  if (typeof value !== "string") return null;
  const digits = value.replace(/[^\d]/g, "");
  if (!digits) return null;
  const amount = Number(digits);
  if (!Number.isFinite(amount) || amount < 1) return null;
  return Math.round(amount);
}
