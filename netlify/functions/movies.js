import { webHandler } from './_shared/webHandler.js';
import { json } from './_shared/security.js';
import { fetchUpstream, parseMediaItems } from './_shared/upstream.js';
import { integrationEnv } from './_shared/integrationEnv.js';

async function loadMedia(item, apiKey) {
  const mediaType = item.mediaType === 'tv' ? 'tv' : 'movie';
  const endpoint = mediaType === 'tv' ? 'tv' : 'movie';
  const response = await fetchUpstream(`https://api.themoviedb.org/3/${endpoint}/${item.id}?api_key=${encodeURIComponent(apiKey)}&language=en-US`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Movie provider unavailable.');
  const data = await response.json();
  if (!data || data.status_message) return null;
  const title = mediaType === 'tv' ? (data.name || data.title || '') : (data.title || data.name || '');
  if (!data.id || !title) return null;
  return {
    ...data,
    media_type: mediaType,
    title,
    release_date: mediaType === 'tv' ? (data.first_air_date || data.release_date || '') : (data.release_date || data.first_air_date || ''),
  };
}

export const handleEvent = async (event) => {
  if (event.httpMethod !== "GET") return json(405, { error: "Method not allowed." }, { Allow: "GET" });
  let parsedItems;
  try { parsedItems = parseMediaItems(event.queryStringParameters?.ids); }
  catch { return json(400, { error: 'Use at most 60 positive movie or series IDs.' }); }
  const API_KEY = integrationEnv('TMDB_API_KEY');

  if (!API_KEY) {
    return json(503, { error: 'Service temporarily unavailable.' });
  }

  try {
    if (parsedItems.length > 0) {
      const requests = parsedItems.map((item) => loadMedia(item, API_KEY));
      const results = await Promise.all(requests);
      const mediaByKey = new Map(
        results
          .filter((entry) => entry?.id && entry?.title && !entry?.status_message)
          .map((entry) => [`${entry.media_type === 'tv' ? 'tv' : 'movie'}:${entry.id}`, entry])
      );

      const orderedMedia = parsedItems
        .map((item) => mediaByKey.get(item.key))
        .filter(Boolean);

      return {
        statusCode: 200,
        headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60, s-maxage=300' },
        body: JSON.stringify(orderedMedia),
      };
    }

    const MOVIE_CONFIG = [
      { id: 936075, favorite: false, myRating: 7.5 },
      { id: 1589775, favorite: false, myRating: 9.0 },
      { id: 83533, favorite: true, myRating: 9.5 },
      { id: 1287571, favorite: false, myRating: 9.0 },
      { id: 1061474, favorite: false, myRating: 8.5 },
      { id: 617126, favorite: false, myRating: 8.5 },
      { id: 1234821, favorite: false, myRating: 8.0 },
      { id: 986056, favorite: false, myRating: 8.0 },
      { id: 911430, favorite: false, myRating: 8.7 },
      { id: 822119, favorite: false, myRating: 7.8 },
      { id: 533535, favorite: true },
      { id: 912649, favorite: false },
      { id: 939243, favorite: false },
      { id: 1175161, favorite: false },
      { id: 889737, favorite: false },
      { id: 447365, favorite: true },
      { id: 502356, favorite: false },
      { id: 569094, favorite: false },
      { id: 609681, favorite: false },
      { id: 667538, favorite: false },
      { id: 640146, favorite: false },
      { id: 572802, favorite: false },
      { id: 335977, favorite: false },
      { id: 298618, favorite: false },
      { id: 565770, favorite: false },
      { id: 76600, favorite: true },
      { id: 453395, favorite: false },
      { id: 505642, favorite: false },
      { id: 414906, favorite: false },
      { id: 616037, favorite: false },
      { id: 675353, favorite: false },
      { id: 436270, favorite: false },
      { id: 634649, favorite: true },
      { id: 580489, favorite: false },
      { id: 566525, favorite: false },
      { id: 524434, favorite: false },
      { id: 497698, favorite: false },
      { id: 436969, favorite: false },
      { id: 454626, favorite: true },
      { id: 464052, favorite: false },
      { id: 299534, favorite: true },
      { id: 429617, favorite: false },
      { id: 299537, favorite: false },
      { id: 475557, favorite: false },
      { id: 181812, favorite: false },
      { id: 287947, favorite: false },
      { id: 299536, favorite: true },
      { id: 284054, favorite: false },
      { id: 424694, favorite: false },
      { id: 297802, favorite: false },
      { id: 335983, favorite: false },
      { id: 363088, favorite: false },
      { id: 324857, favorite: false },
      { id: 424783, favorite: false },
      { id: 383498, favorite: false },
    ];

    const requests = MOVIE_CONFIG.map(movie =>
      loadMedia({ id: movie.id, mediaType: movie.mediaType || 'movie' }, API_KEY)
        .then(data => data ? ({
          ...data,
          isFavorite: movie.favorite,
          myRating: movie.myRating
        }) : null)
    );

    const results = await Promise.all(requests);
    const validMovies = results.filter(movie => movie?.title && !movie?.status_message);

    return {
      statusCode: 200,
      headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60, s-maxage=300' },
      body: JSON.stringify(validMovies),
    };

  } catch {
    return json(502, { error: 'Service temporarily unavailable.' });
  }
};

export default webHandler(handleEvent);
export const config = { path: '/api/movies', rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
