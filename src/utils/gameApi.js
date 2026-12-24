export const GAME_STATUSES = ['playing', 'played', 'wishlist'];

const GAME_CACHE_PREFIX = 'afk-rawg-cache-v1:';
const GAME_CACHE_TTL_MS = 15 * 60 * 1000;
const memoryCache = new Map();

export function normalizeGameStatus(value) {
  return GAME_STATUSES.includes(value) ? value : 'played';
}

export function extractRawgKey(input) {
  const raw = String(input ?? '').trim();
  if (!raw) return '';
  const urlMatch = raw.match(/rawg\.io\/games\/([a-z0-9-]+)/i);
  const candidate = (urlMatch ? urlMatch[1] : raw).trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  return /^[a-z0-9](?:[a-z0-9-]{0,118}[a-z0-9])?$/.test(candidate) ? candidate : '';
}

export function getOptimizedRawgImage(url, width = 600, height = 400) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.hostname !== 'media.rawg.io') return raw;
    if (/^\/media\/(?:crop|resize)\//i.test(parsed.pathname)) return raw;
    if (!parsed.pathname.startsWith('/media/')) return raw;
    parsed.pathname = parsed.pathname.replace('/media/', `/media/crop/${width}/${height}/`);
    return parsed.toString();
  } catch {
    return raw;
  }
}

function readCachedGames(cacheKey) {
  const now = Date.now();
  const inMemory = memoryCache.get(cacheKey);
  if (inMemory && now - inMemory.timestamp < GAME_CACHE_TTL_MS) {
    return inMemory.data;
  }

  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(`${GAME_CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data) || now - Number(parsed.timestamp) >= GAME_CACHE_TTL_MS) {
      window.sessionStorage.removeItem(`${GAME_CACHE_PREFIX}${cacheKey}`);
      return null;
    }
    memoryCache.set(cacheKey, parsed);
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCachedGames(cacheKey, data) {
  const entry = { timestamp: Date.now(), data };
  memoryCache.set(cacheKey, entry);
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(`${GAME_CACHE_PREFIX}${cacheKey}`, JSON.stringify(entry));
  } catch {
    return;
  }
}

export async function fetchGameDetails(items) {
  const seen = new Set();
  const keys = [];
  for (const item of items) {
    const raw = typeof item === 'object' && item !== null ? (item.rawgSlug ?? item.slug ?? item.id) : item;
    const key = extractRawgKey(raw);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    keys.push(key);
  }

  if (keys.length === 0) return [];

  const cacheKey = keys.join(',');
  const cached = readCachedGames(cacheKey);
  if (cached) return cached;

  const result = [];
  for (let index = 0; index < keys.length; index += 40) {
    const response = await fetch(`/api/games?ids=${encodeURIComponent(keys.slice(index, index + 40).join(','))}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Game details are temporarily unavailable.');
    const data = await response.json();
    if (Array.isArray(data)) result.push(...data);
  }

  writeCachedGames(cacheKey, result);
  return result;
}
