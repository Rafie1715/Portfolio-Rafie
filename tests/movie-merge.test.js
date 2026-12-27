import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeCinemaMovies, parsePersonalRating } from '../src/utils/movieApi.js';

test('parsePersonalRating validates bounded 0-10 scores and ignores empty inputs', () => {
  assert.equal(parsePersonalRating(''), null);
  assert.equal(parsePersonalRating(null), null);
  assert.equal(parsePersonalRating(11), null);
  assert.equal(parsePersonalRating(-1), null);
  assert.equal(parsePersonalRating('9.25'), 9.3);
  assert.equal(parsePersonalRating(8.5), 8.5);
});

test('mergeCinemaMovies applies admin Best of the Year and overrides legacy favorite in the same year', () => {
  const picks = [
    { movieId: 1396, mediaType: 'tv', isFavorite: true, myRating: 9.8, note: 'Masterpiece', order: 1 },
    { movieId: 299534, mediaType: 'movie', isFavorite: false, myRating: '', order: 2 },
  ];
  const detailData = [
    { id: 1396, media_type: 'tv', title: 'Breaking Bad', release_date: '2024-01-20', vote_average: 8.9 },
    { id: 299534, media_type: 'movie', title: 'Avengers: Endgame', release_date: '2019-04-24', vote_average: 8.3 },
  ];
  const legacyMovies = [
    { id: 533535, media_type: 'movie', title: 'Deadpool & Wolverine', release_date: '2024-07-24', isFavorite: true, myRating: 8.5 },
    { id: 299534, media_type: 'movie', title: 'Avengers: Endgame', release_date: '2019-04-24', isFavorite: true, myRating: 9.2 },
    { id: 447365, media_type: 'movie', title: 'Guardians Vol. 3', release_date: '2023-05-03', isFavorite: true },
  ];

  const merged = mergeCinemaMovies(picks, detailData, legacyMovies);

  assert.equal(merged.length, 4);
  const breakingBad = merged.find((item) => item.id === 1396);
  const deadpool = merged.find((item) => item.id === 533535);
  const endgame = merged.find((item) => item.id === 299534);
  const guardians = merged.find((item) => item.id === 447365);

  assert.equal(breakingBad.isFavorite, true);
  assert.equal(breakingBad.myRating, 9.8);
  assert.equal(deadpool.isFavorite, false);
  assert.equal(endgame.isFavorite, false);
  assert.equal(endgame.myRating, 9.2);
  assert.equal(guardians.isFavorite, true);
});
