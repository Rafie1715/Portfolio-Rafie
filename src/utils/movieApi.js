export function normalizeMediaType(value) {
  return value === 'tv' ? 'tv' : 'movie';
}

function resolveNumericMediaId(entry) {
  const rawId =
    entry?.movieId !== undefined && entry?.movieId !== null && entry?.movieId !== ''
      ? entry.movieId
      : entry?.id;
  return Number(rawId);
}

export function getMediaKey(entry) {
  const mediaType = normalizeMediaType(entry?.media_type ?? entry?.mediaType);
  const id = resolveNumericMediaId(entry);
  return `${mediaType}:${id}`;
}

export function formatMediaToken(entry) {
  if (typeof entry === 'number') {
    return Number.isSafeInteger(entry) && entry > 0 ? String(entry) : '';
  }
  if (typeof entry === 'string') {
    const trimmed = entry.trim();
    return /^(?:(movie|tv):)?[1-9][0-9]{0,9}$/.test(trimmed) ? trimmed : '';
  }
  if (entry && typeof entry === 'object') {
    const id = resolveNumericMediaId(entry);
    if (!Number.isSafeInteger(id) || id <= 0) return '';
    const mediaType = normalizeMediaType(entry.media_type ?? entry.mediaType);
    return mediaType === 'tv' ? `tv:${id}` : String(id);
  }
  return '';
}

export async function fetchMovieDetails(items) {
  const seen = new Set();
  const tokens = [];
  for (const item of items) {
    const token = formatMediaToken(item);
    if (!token) continue;
    const key = token.includes(':') ? token : `movie:${token}`;
    if (seen.has(key)) continue;
    seen.add(key);
    tokens.push(token);
  }

  const result = [];
  for (let index = 0; index < tokens.length; index += 60) {
    const response = await fetch(`/api/movies?ids=${tokens.slice(index, index + 60).join(',')}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error('Movie details are temporarily unavailable.');
    const data = await response.json();
    if (Array.isArray(data)) result.push(...data);
  }
  return result;
}
