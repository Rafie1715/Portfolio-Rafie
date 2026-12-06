export const GAME_STATUSES = ['playing', 'played', 'wishlist'];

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

  const result = [];
  for (let index = 0; index < keys.length; index += 40) {
    const response = await fetch(`/api/games?ids=${encodeURIComponent(keys.slice(index, index + 40).join(','))}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Game details are temporarily unavailable.');
    const data = await response.json();
    if (Array.isArray(data)) result.push(...data);
  }
  return result;
}
