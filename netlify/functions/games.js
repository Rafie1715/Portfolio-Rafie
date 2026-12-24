import { webHandler } from './_shared/webHandler.js';
import { json } from './_shared/security.js';
import { fetchUpstream, parseGameIds } from './_shared/upstream.js';
import { integrationEnv } from './_shared/integrationEnv.js';

async function loadGame(identifier, apiKey) {
  const response = await fetchUpstream(
    `https://api.rawg.io/api/games/${encodeURIComponent(identifier)}?key=${encodeURIComponent(apiKey)}`
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Game provider unavailable.');
  const data = await response.json();
  if (!data?.id || !data?.name) return null;

  return {
    id: data.id,
    slug: data.slug || identifier,
    requestedKey: identifier,
    name: data.name,
    released: data.released || '',
    background_image: data.background_image || '',
    rating: typeof data.rating === 'number' ? data.rating : null,
    metacritic: typeof data.metacritic === 'number' ? data.metacritic : null,
    genres: Array.isArray(data.genres)
      ? data.genres.map((genre) => genre?.name).filter(Boolean).slice(0, 3)
      : [],
    platforms: Array.isArray(data.parent_platforms)
      ? data.parent_platforms.map((entry) => entry?.platform?.name).filter(Boolean).slice(0, 4)
      : [],
  };
}

export const handleEvent = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method not allowed.' }, { Allow: 'GET' });

  let parsedIds;
  try {
    parsedIds = parseGameIds(event.queryStringParameters?.ids);
  } catch {
    return json(400, { error: 'Use at most 40 valid game slugs or IDs.' });
  }

  if (parsedIds.length === 0) {
    return {
      statusCode: 200,
      headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
      body: JSON.stringify([]),
    };
  }

  const API_KEY = integrationEnv('RAWG_API_KEY');
  if (!API_KEY) {
    return json(503, { error: 'Service temporarily unavailable.' });
  }

  try {
    const results = await Promise.all(parsedIds.map((identifier) => loadGame(identifier, API_KEY)));
    const gameByKey = new Map();
    for (const game of results) {
      if (!game) continue;
      gameByKey.set(game.requestedKey, game);
      if (game.slug) gameByKey.set(String(game.slug).toLowerCase(), game);
      if (game.id) gameByKey.set(String(game.id), game);
    }

    const orderedGames = parsedIds
      .map((identifier) => gameByKey.get(identifier))
      .filter(Boolean);

    return {
      statusCode: 200,
      headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' },
      body: JSON.stringify(orderedGames),
    };
  } catch {
    return json(502, { error: 'Service temporarily unavailable.' });
  }
};

export default webHandler(handleEvent);
export const config = { path: '/api/games', rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
