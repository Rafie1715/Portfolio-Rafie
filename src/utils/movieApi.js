export function normalizeMediaType(value) {
  return value === 'tv' ? 'tv' : 'movie';
}

export function parsePersonalRating(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) return null;
  return Math.round(parsed * 10) / 10;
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

export function getMediaReleaseYear(entry) {
  const dateStr = entry?.release_date || entry?.first_air_date;
  if (!dateStr || typeof dateStr !== 'string') return '';
  return dateStr.split('-')[0] || '';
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

export function mergeCinemaMovies(picks, detailData, legacyMovies = []) {
  const safeLegacy = Array.isArray(legacyMovies) ? legacyMovies : [];
  const safeDetails = Array.isArray(detailData) ? detailData : [];
  const safePicks = Array.isArray(picks) ? picks : [];

  if (safePicks.length === 0 || safeDetails.length === 0) {
    return safeLegacy;
  }

  const detailByKey = new Map(
    safeDetails
      .filter((entry) => entry?.id)
      .map((entry) => [getMediaKey(entry), entry])
  );
  const legacyByKey = new Map(
    safeLegacy
      .filter((entry) => entry?.id)
      .map((entry) => [getMediaKey(entry), entry])
  );

  const adminMovies = [];
  const adminKeys = new Set();

  for (const pick of safePicks) {
    const key = getMediaKey(pick);
    if (adminKeys.has(key)) continue;
    const detail = detailByKey.get(key);
    if (!detail) continue;

    const legacyMatch = legacyByKey.get(key);
    const customRating = parsePersonalRating(pick.myRating);
    const fallbackRating = parsePersonalRating(legacyMatch?.myRating);

    adminKeys.add(key);
    adminMovies.push({
      ...detail,
      media_type: normalizeMediaType(detail.media_type ?? pick.mediaType),
      isFavorite: Boolean(pick.isFavorite),
      myRating: customRating !== null ? customRating : fallbackRating ?? undefined,
      note: typeof pick.note === 'string' ? pick.note : '',
      order: pick.order,
    });
  }

  if (adminMovies.length === 0) {
    return safeLegacy;
  }

  const adminFavoriteYears = new Set(
    adminMovies
      .filter((movie) => movie.isFavorite)
      .map((movie) => getMediaReleaseYear(movie))
      .filter(Boolean)
  );

  const remainingLegacy = safeLegacy
    .filter((movie) => !adminKeys.has(getMediaKey(movie)))
    .map((movie) => {
      const year = getMediaReleaseYear(movie);
      if (movie.isFavorite && year && adminFavoriteYears.has(year)) {
        return { ...movie, isFavorite: false };
      }
      return movie;
    });

  return [...adminMovies, ...remainingLegacy];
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
