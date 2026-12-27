import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { ArrowLeft, Star } from 'lucide-react';
import SEO from '../../components/SEO';
import PageTransition from '../../components/PageTransition';
import { useFirebaseInit } from '../../hooks/useFirebaseInit';
import { fetchMovieDetails, getMediaKey, mergeCinemaMovies, normalizeMediaType } from '../../utils/movieApi';

const CinemaLogPreview = () => {
  const { dbFirestore } = useFirebaseInit('dbFirestore');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mediaFilter, setMediaFilter] = useState('all');

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/movies');
        const data = await response.json();
        const legacyMovies = Array.isArray(data) ? data : [];

        if (!dbFirestore) {
          setMovies(legacyMovies);
          return;
        }

        const snapshot = await getDocs(query(collection(dbFirestore, 'moviePicks'), where('isPublished', '==', true)));
        const picks = snapshot.docs
          .map((entry) => ({ id: entry.id, ...entry.data() }))
          .filter((item) => item.isPublished !== false)
          .map((item) => ({
            movieId: Number.parseInt(String(item.movieId), 10),
            mediaType: normalizeMediaType(item.mediaType),
            note: item.note || '',
            isFavorite: Boolean(item.isFavorite),
            myRating: item.myRating,
            order: Number.isFinite(Number(item.order)) ? Number(item.order) : Number.MAX_SAFE_INTEGER,
          }))
          .filter((item) => Number.isFinite(item.movieId) && item.movieId > 0)
          .sort((a, b) => a.order - b.order);

        if (picks.length === 0) {
          setMovies(legacyMovies);
          return;
        }

        const adminMovies = await fetchMovieDetails(picks);
        setMovies(mergeCinemaMovies(picks, adminMovies, legacyMovies));
      } catch (error) {
        console.error('Error loading cinema log preview:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [dbFirestore]);

  const movieCount = movies.filter((entry) => normalizeMediaType(entry?.media_type) === 'movie').length;
  const seriesCount = movies.filter((entry) => normalizeMediaType(entry?.media_type) === 'tv').length;
  const filteredMovies = mediaFilter === 'all'
    ? movies
    : movies.filter((entry) => normalizeMediaType(entry?.media_type) === mediaFilter);

  const groupMoviesByYear = (movieList) => {
    const grouped = {};

    movieList.forEach((movie) => {
      const dateStr = movie.release_date || movie.first_air_date;
      if (!dateStr) return;
      const year = dateStr.split('-')[0];
      if (!grouped[year]) grouped[year] = [];
      grouped[year].push(movie);
    });

    return Object.entries(grouped).sort((a, b) => b[0] - a[0]);
  };

  const moviesByYear = groupMoviesByYear(filteredMovies);
  const getTmdbUrl = (item) => `https://www.themoviedb.org/${normalizeMediaType(item?.media_type)}/${item.id}`;
  const getRating = (item) => {
    const value = Number(item?.myRating ?? item?.vote_average);
    return Number.isFinite(value) ? value.toFixed(1) : '-';
  };

  return (
    <PageTransition>
      <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
        <SEO
          title="Cinema & Series Log Preview | Rafie Rojagat"
          description="Preview of the Cinema & Series Log layout used on the AFK page."
          url="https://rafierb.me/admin/cinema-log-preview"
        />

        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3.5">
              <Link
                to="/admin/movie-picks"
                aria-label="Kembali ke pengelolaan film dan series"
                className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-300 dark:hover:border-white/30"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                  Admin · Pratinjau AFK
                </p>
                <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
                  Pratinjau Catatan Film & Series
                </h1>
                <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                  Menampilkan gabungan katalog bawaan dan film/series yang berstatus Tayang di Firestore.
                </p>
              </div>
            </div>

            <div className="inline-flex self-start rounded-xl border border-stone-200 bg-white p-1 dark:border-white/10 dark:bg-darkLight">
              {[
                { key: 'all', label: 'Semua', count: movies.length },
                { key: 'movie', label: 'Film', count: movieCount },
                { key: 'tv', label: 'Series', count: seriesCount },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMediaFilter(tab.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    mediaFilter === tab.key
                      ? 'bg-stone-950 text-white dark:bg-white dark:text-stone-950'
                      : 'text-stone-600 hover:text-stone-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          <motion.section
            className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-darkLight sm:p-7"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[0, 1].map((item) => (
                  <div key={item} className="h-64 animate-pulse rounded-xl bg-stone-200/70 dark:bg-slate-800" />
                ))}
              </div>
            ) : moviesByYear.length === 0 ? (
              <p className="py-12 text-center text-sm text-stone-500 dark:text-slate-400">
                Belum ada judul pada kategori ini. Tambahkan melalui halaman Kelola Film & Series.
              </p>
            ) : (
              <div className="space-y-10">
                {moviesByYear.map(([year, yearMovies]) => {
                  const fav = yearMovies.find((movie) => movie.isFavorite);
                  const others = fav
                    ? yearMovies.filter((movie) => getMediaKey(movie) !== getMediaKey(fav))
                    : yearMovies;

                  return (
                    <div key={year}>
                      <div className="mb-4 flex items-baseline gap-3 border-b border-stone-100 pb-2 dark:border-white/10">
                        <h2 className="text-3xl font-black text-stone-950 dark:text-white">{year}</h2>
                        <span className="font-mono text-xs text-stone-500 dark:text-slate-400">
                          {yearMovies.length} judul
                        </span>
                      </div>

                      <div className={`grid gap-4 ${fav ? 'lg:grid-cols-[1.35fr_1fr]' : ''}`}>
                        {fav && (
                          <a
                            href={getTmdbUrl(fav)}
                            target="_blank"
                            rel="noreferrer"
                            className="group relative aspect-video overflow-hidden rounded-xl bg-stone-200 dark:bg-slate-800"
                          >
                            {(fav.backdrop_path || fav.poster_path) && (
                              <img
                                src={`https://image.tmdb.org/t/p/w780${fav.backdrop_path || fav.poster_path}`}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                alt={fav.title}
                              />
                            )}
                            {normalizeMediaType(fav.media_type) === 'tv' && (
                              <span className="absolute left-3 top-3 rounded-md bg-stone-950/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                                Series
                              </span>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-4">
                              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-amber-300">
                                <Star className="size-3.5 fill-amber-300" aria-hidden="true" />
                                <span>Terbaik Tahun Ini · {getRating(fav)}</span>
                              </div>
                              <h3 className="line-clamp-1 text-lg font-black text-white">{fav.title}</h3>
                            </div>
                          </a>
                        )}

                        {others.length > 0 && (
                          <div className={`grid grid-cols-2 min-[400px]:grid-cols-3 gap-3 ${fav ? '' : 'sm:grid-cols-4 lg:grid-cols-6'}`}>
                            {others.map((movie) => {
                              const isSeries = normalizeMediaType(movie.media_type) === 'tv';
                              return (
                                <a
                                  key={getMediaKey(movie)}
                                  href={getTmdbUrl(movie)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="group relative aspect-[2/3] overflow-hidden rounded-lg bg-stone-200 dark:bg-slate-800"
                                >
                                  {movie.poster_path && (
                                    <img
                                      src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                      loading="lazy"
                                      alt={movie.title}
                                    />
                                  )}
                                  {isSeries && (
                                    <span className="absolute left-2 top-2 rounded bg-stone-950/80 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                                      Series
                                    </span>
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80 transition-opacity sm:opacity-0 sm:group-hover:opacity-100" />
                                  <div className="absolute inset-x-0 bottom-0 p-2 text-center opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                                    <p className="line-clamp-2 text-[11px] font-bold leading-tight text-white">{movie.title}</p>
                                    <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-300">
                                      <Star className="size-2.5 fill-amber-300" aria-hidden="true" />
                                      <span>
                                        {getRating(movie)}
                                        {isSeries && movie.number_of_seasons ? ` · ${movie.number_of_seasons}S` : ''}
                                      </span>
                                    </p>
                                  </div>
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </PageTransition>
  );
};

export default CinemaLogPreview;
