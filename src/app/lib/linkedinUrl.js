const LINKEDIN_INPUT_PATTERN =
  /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9\-._%]+\/?$/i;

export function normalizeLinkedInUrl(url) {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** Accepts linkedin.com/… with or without http(s)://; returns canonical https URL or null. */
export function parseLinkedInUrl(input) {
  if (typeof input !== "string") return null;
  const trimmed = input.trim().slice(0, 200);
  if (!trimmed || !LINKEDIN_INPUT_PATTERN.test(trimmed)) return null;
  return normalizeLinkedInUrl(trimmed);
}