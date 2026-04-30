/**
 * Optional AI classification — swap `mockClassifyListing` for a real API call.
 * Keeps the same JSON contract: { label, confidence }.
 */
import type { AIClassification } from '@/types/listing';

export interface AIClassifyInput {
  title: string;
  description: string;
  price: number | null;
  source: 'marketplace' | 'group';
}

/**
 * Mock classifier: lightweight keyword heuristics + random-ish confidence.
 * Replace with fetch() to your backend that calls OpenAI/Anthropic/etc.
 */
export async function mockClassifyListing(input: AIClassifyInput): Promise<AIClassification> {
  const text = `${input.title} ${input.description}`.toLowerCase();
  await new Promise((r) => setTimeout(r, 30));

  if (/\b(scam|wire\s*transfer|gift\s*card|western\s*union)\b/i.test(text)) {
    return { label: 'scam', confidence: 0.82 };
  }
  if (/\b(brand new|multiple|bulk|wholesale)\b/i.test(text)) {
    return { label: 'reseller', confidence: 0.71 };
  }
  return { label: 'legit', confidence: 0.65 };
}
