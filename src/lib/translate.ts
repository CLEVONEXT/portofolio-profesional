// Auto-translate EN↔ID via the free MyMemory API (no key, public CORS).
// shortcut: MyMemory allows ~5k chars/day per IP without an email key, calls run sequentially and are cached;
// upgrade to a keyed provider (DeepL/Google) if the site outgrows that limit.
export type TargetLang = 'en' | 'id';
export type Bilingual<T> = { en: T; id: T };

const cache = new Map<string, string>();

async function translateText(text: string, target: TargetLang): Promise<string> {
  // Keep translations clean/safe: placeholders, emails, URLs and empty strings pass through untouched.
  if (!text.trim() || /^\[.*\]$/.test(text.trim()) || /^https?:\/\//.test(text.trim()) || text.includes('{{')) {
    return text;
  }
  const source: TargetLang = target === 'id' ? 'en' : 'id';
  const key = `${source}>${target}:${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
    const res = await fetch(url);
    if (!res.ok) return text;
    const data = (await res.json()) as { responseData?: { translatedText?: string }; responseStatus?: number };
    const out = data.responseData?.translatedText?.trim();
    const ok = data.responseStatus === 200 && out && !/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(out);
    if (!ok) return text;
    cache.set(key, out);
    return out;
  } catch {
    return text;
  }
}

function collectPaths(value: unknown, path: (string | number)[] = []): { path: (string | number)[]; text: string }[] {
  if (typeof value === 'string') return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((item, i) => collectPaths(item, [...path, i]));
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => collectPaths(v, [...path, k]));
  }
  return [];
}

function applyPath<T>(root: T, path: (string | number)[], value: string): void {
  let cursor = root as any;
  for (let i = 0; i < path.length - 1; i += 1) cursor = cursor[path[i]];
  cursor[path[path.length - 1]] = value;
}

/** Returns a copy of `value` with every string leaf translated into `target`. Untranslatable text is kept as-is. */
export async function translateTree<T>(value: T, target: TargetLang): Promise<T> {
  const out = JSON.parse(JSON.stringify(value)) as T;
  for (const { path, text } of collectPaths(value)) {
    const translated = await translateText(text, target);
    if (translated !== text) applyPath(out, path, translated);
  }
  return out;
}

/** Mirror a single-language value into both language slots, auto-translating the other one. */
export async function twin<T>(value: T, writtenIn: TargetLang): Promise<Bilingual<T>> {
  const other = await translateTree(value, writtenIn === 'en' ? 'id' : 'en');
  return writtenIn === 'en' ? { en: value, id: other } : { en: other, id: value };
}

/** Translate each leaf of `source` into `target` under the same keys; failures stay untranslated. */
export async function translateLeaves<T extends object>(source: T, target: TargetLang): Promise<Partial<T>> {
  const out: Record<string, unknown> = {};
  for (const { path, text } of collectPaths(source)) {
    if (path.length === 0) continue;
    const translated = await translateText(text, target);
    let cursor: Record<string, unknown> = out;
    for (let i = 0; i < path.length - 1; i += 1) {
      const key = path[i];
      if (typeof cursor[key] !== 'object' || cursor[key] === null) cursor[key] = typeof path[i + 1] === 'number' ? [] : {};
      cursor = cursor[key] as Record<string, unknown>;
    }
    cursor[path[path.length - 1]] = translated;
  }
  return out as Partial<T>;
}

/**
 * Admin "automatic language" mirrors: the editor writes one language, the other is translated.
 * Each field is the same shape under `en` and `id`.
 */
export interface SiteCopy {
  nav: Record<string, string>;
  hero: Record<string, string>;
  about: {
    eyebrow: string;
    headlineStart: string;
    headlineItalic: string;
    intro: string;
    journey: string;
    highlights: { label: string; value: string }[];
  };
  projects: Record<string, string>;
  skills: Record<string, string>;
  experience: Record<string, string>;
  achievements: Record<string, string>;
  contact: Record<string, string>;
  footer: Record<string, string>;
}
export type SiteCopyMirror = Bilingual<SiteCopy>;
