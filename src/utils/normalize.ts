/**
 * Text normalization for keyword matching and noise reduction.
 */

/** Lowercase, collapse whitespace, strip common punctuation noise. */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\p{L}\p{N}\s$.,%-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Parse a price from free text (USD-style: $123, 123 USD, 1,234.56).
 * Returns null if no plausible number found.
 */
export function parsePriceFromText(text: string): number | null {
  const t = text.replace(/\u00a0/g, ' ');
  // Prefer explicit currency patterns
  const patterns = [
    /\$\s*([\d,]+(?:\.\d{1,2})?)/,
    /([\d,]+(?:\.\d{1,2})?)\s*(?:usd|\$)/i,
    /(?:price|firm)[:\s]*\$?\s*([\d,]+(?:\.\d{1,2})?)/i,
  ];
  for (const re of patterns) {
    const m = t.match(re);
    if (m?.[1]) {
      const n = Number(m[1].replace(/,/g, ''));
      if (!Number.isNaN(n) && n >= 0 && n < 1_000_000_000) return n;
    }
  }
  // Fallback: first number that looks like a price (avoid years like 2024)
  const loose = t.match(/\b(\d{1,3}(?:,\d{3})+|\d{1,6})(?:\.\d{1,2})?\b/);
  if (loose?.[1]) {
    const n = Number(loose[1].replace(/,/g, ''));
    if (!Number.isNaN(n) && n > 0 && n < 1_000_000) return n;
  }
  return null;
}

/** Split user filter input into keyword tokens. */
export function parseKeywordTokens(input: string): string[] {
  return normalizeText(input)
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
