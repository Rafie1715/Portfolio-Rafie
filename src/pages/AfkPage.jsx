import { fetchMovieDetails, getMediaKey, normalizeMediaType } from '../utils/movieApi';
import { extractRawgKey, fetchGameDetails, getOptimizedRawgImage, normalizeGameStatus } from '../utils/gameApi';
import { recordEngagement } from '../utils/engagementApi';
import Icon from '../components/Icon';
import { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SEO from '../components/SEO';
import { useTranslation } from 'react-i18next';
import PageTransition from '../components/PageTransition';
import { useFirebaseInit } from '../hooks/useFirebaseInit';
import { collection, getDocs, orderBy, query, limit, where } from 'firebase/firestore';

const SpotifyNowPlaying = lazy(() => import('../components/SpotifyNowPlaying'));
const SpotifyTopTracks = lazy(() => import('../components/SpotifyTopTracks'));

const AMBIENT_EQUALIZER_BARS = [42, 78, 58, 112, 72, 132, 88, 54, 104, 68, 122, 48];
const AMBIENT_FILM_FRAMES = Array.from({ length: 9 });
const INITIAL_VISIBLE_GAMES = 9;

const GameCoverImage = ({ src, alt }) => {
    const optimizedSrc = getOptimizedRawgImage(src, 600, 400);
    const [currentSrc, setCurrentSrc] = useState(optimizedSrc || src || '');
    const [loaded, setLoaded] = useState(false);

    if (!currentSrc) return null;

    return (
        <>
            {!loaded && (
                <div className="absolute inset-0 animate-pulse bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            )}
            <img
                src={currentSrc}
                alt={alt}
                width={600}
                height={400}
                loading="lazy"
                decoding="async"
                onLoad={() => setLoaded(true)}
                onError={() => {
                    if (src && currentSrc !== src) {
                        setCurrentSrc(src);
                    } else {
                        setLoaded(true);
                    }
                }}
                className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${loaded ? 'opacity-100' : 'opacity-0'}`}
            />
        </>
    );
};

const useNearViewport = (rootMargin = '480px 0px') => {
    const ref = useRef(null);
    const [isNearViewport, setIsNearViewport] = useState(
        () => typeof window !== 'undefined' && !('IntersectionObserver' in window),
    );

    useEffect(() => {
        const element = ref.current;
        if (!element) return undefined;

        if (!('IntersectionObserver' in window)) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setIsNearViewport(true);
                observer.disconnect();
            },
            { rootMargin },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [rootMargin]);

    return [ref, isNearViewport];
};

const AfkPage = () => {
    const DISCORD_ID = "717196208996876379";
    const { t } = useTranslation();
    const { dbFirestore, loading: loadingFirebase } = useFirebaseInit('dbFirestore');

    const [movies, setMovies] = useState([]);
    const [watchlist, setWatchlist] = useState([]);
    const [games, setGames] = useState([]);
    const [loadingMovies, setLoadingMovies] = useState(true);
    const [moviesError, setMoviesError] = useState(false);
    const [loadingWatchlist, setLoadingWatchlist] = useState(true);
    const [watchlistError, setWatchlistError] = useState(false);
    const [loadingGames, setLoadingGames] = useState(true);
    const [gamesError, setGamesError] = useState(false);
    const [gameFilter, setGameFilter] = useState('all');
    const [showAllGames, setShowAllGames] = useState(false);
    const [discordData, setDiscordData] = useState(null);
    const [reactionPhase, setReactionPhase] = useState('idle');
    const [reactionMessage, setReactionMessage] = useState('');
    const [reactionTime, setReactionTime] = useState(null);
    const [bestReactionTime, setBestReactionTime] = useState(null);
    const [reactionHistory, setReactionHistory] = useState(() => {
        if (typeof window === 'undefined') return [];
        try {
            const stored = localStorage.getItem('afk-reaction-leaderboard');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });
    const [reactionSaved, setReactionSaved] = useState(false);
    const [showMovieArchive, setShowMovieArchive] = useState(false);
    const [mediaFilter, setMediaFilter] = useState('all');
    const reactionStartRef = useRef(null);
    const reactionTimerRef = useRef(null);
    const reactionAudioRef = useRef(null);
    const afkHeaderRef = useRef(null);
    const [isAfkHeaderVisible, setIsAfkHeaderVisible] = useState(true);
    const [musicSectionRef, shouldLoadMusic] = useNearViewport();
    const [cinemaSectionRef, shouldLoadCinema] = useNearViewport();
    const [gamesSectionRef, shouldLoadGames] = useNearViewport('950px 0px');
    const [reactionSectionRef, shouldLoadLeaderboard] = useNearViewport('420px 0px');
    const [watchlistSectionRef, shouldLoadWatchlist] = useNearViewport('700px 0px');

    useEffect(() => {
        const element = afkHeaderRef.current;
        if (!element) return undefined;

        const observer = new IntersectionObserver(
            ([entry]) => setIsAfkHeaderVisible(entry.isIntersecting),
            { threshold: 0.08 },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const getReactionInitials = () => {
        const sourceName = 'Rafie Rojagat';
        const initials = sourceName
            .split(/\s+/)
            .filter(Boolean)
            .map((part) => part[0])
            .join('')
            .slice(0, 4)
            .toUpperCase();

        return initials || 'RR';
    };

    const playSuccessTone = () => {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;

            if (!reactionAudioRef.current) {
                reactionAudioRef.current = new AudioContextClass();
            }

            const audioContext = reactionAudioRef.current;
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1320, audioContext.currentTime + 0.14);

            gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.06, audioContext.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.18);

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            console.error('Unable to play success tone:', error);
        }
    };

    useEffect(() => {
        if (!shouldLoadCinema) return undefined;

        const fetchOther = async () => {
            try {
                setLoadingMovies(true);
                setMoviesError(false);
                const moviesRes = await fetch('/api/movies');
                if (!moviesRes.ok) throw new Error('Movie service unavailable');
                const moviesText = await moviesRes.text();
                const moviesData = moviesText ? JSON.parse(moviesText) : [];
                const legacyMovies = Array.isArray(moviesData) ? moviesData : [];
                setMovies(legacyMovies);

                if (!dbFirestore) {
                    return;
                }

                const picksSnapshot = await getDocs(query(collection(dbFirestore, 'moviePicks'), where('isPublished', '==', true)));
                const picks = picksSnapshot.docs
                    .map((entry) => ({ id: entry.id, ...entry.data() }))
                    .filter((item) => item.isPublished !== false)
                    .map((item) => ({
                        movieId: Number.parseInt(String(item.movieId), 10),
                        mediaType: normalizeMediaType(item.mediaType),
                        order: Number.isFinite(Number(item.order)) ? Number(item.order) : Number.MAX_SAFE_INTEGER,
                    }))
                    .filter((item) => Number.isFinite(item.movieId) && item.movieId > 0)
                    .sort((a, b) => a.order - b.order);

                if (picks.length === 0) {
                    setMovies(legacyMovies);
                    return;
                }

                const detailData = await fetchMovieDetails(picks);
                const adminMovies = Array.isArray(detailData) ? detailData : [];

                if (adminMovies.length === 0) {
                    setMovies(legacyMovies);
                    return;
                }

                const adminKeys = new Set(adminMovies.map((movie) => getMediaKey(movie)));
                const mergedMovies = [
                    ...adminMovies,
                    ...legacyMovies.filter((movie) => !adminKeys.has(getMediaKey(movie))),
                ];

                setMovies(mergedMovies);
            } catch (error) {
                setMoviesError(true);
                console.error("Error fetching movies:", error);
            } finally {
                setLoadingMovies(false);
            }
        };

        fetchOther();
        return undefined;
    }, [dbFirestore, shouldLoadCinema]);

    useEffect(() => {
        if (!shouldLoadWatchlist || loadingFirebase) return undefined;

        const fetchWatchlist = async () => {
            if (!dbFirestore) {
                setLoadingWatchlist(false);
                return;
            }

            try {
                setLoadingWatchlist(true);
                setWatchlistError(false);
                const snapshot = await getDocs(query(collection(dbFirestore, 'movieWatchlist'), where('isPublished', '==', true)));
                const items = snapshot.docs
                    .map((entry) => ({ id: entry.id, ...entry.data() }))
                    .filter((item) => item.isPublished !== false)
                    .map((item) => ({
                        watchId: item.id,
                        movieId: Number.parseInt(String(item.movieId), 10),
                        mediaType: normalizeMediaType(item.mediaType),
                        note: item.note || '',
                        order: Number.isFinite(Number(item.order)) ? Number(item.order) : Number.MAX_SAFE_INTEGER,
                    }))
                    .filter((item) => Number.isFinite(item.movieId) && item.movieId > 0)
                    .sort((a, b) => a.order - b.order);

                if (items.length === 0) {
                    setWatchlist([]);
                    return;
                }

                const detailData = await fetchMovieDetails(
                    items.map((item) => ({ movieId: item.movieId, mediaType: item.mediaType }))
                );

                const movieMap = new Map(
                    (Array.isArray(detailData) ? detailData : [])
                        .filter((movie) => movie?.id)
                        .map((movie) => [getMediaKey(movie), movie])
                );

                const enrichedWatchlist = items
                    .map((item) => {
                        const movie = movieMap.get(getMediaKey({ movieId: item.movieId, mediaType: item.mediaType }));
                        if (!movie) return null;
                        return {
                            ...movie,
                            media_type: normalizeMediaType(movie.media_type ?? item.mediaType),
                            watchId: item.watchId,
                            note: item.note,
                            watchOrder: item.order,
                        };
                    })
                    .filter(Boolean);

                setWatchlist(enrichedWatchlist);
            } catch (error) {
                console.error('Error fetching watchlist:', error);
                setWatchlistError(true);
                setWatchlist([]);
            } finally {
                setLoadingWatchlist(false);
            }
        };

        fetchWatchlist();
        return undefined;
    }, [dbFirestore, loadingFirebase, shouldLoadWatchlist]);

    useEffect(() => {
        if (!shouldLoadGames || loadingFirebase) return undefined;

        const fetchGames = async () => {
            if (!dbFirestore) {
                setLoadingGames(false);
                return;
            }

            try {
                setLoadingGames(true);
                setGamesError(false);
                const snapshot = await getDocs(query(collection(dbFirestore, 'gamePicks'), where('isPublished', '==', true)));
                const items = snapshot.docs
                    .map((entry) => ({ id: entry.id, ...entry.data() }))
                    .filter((item) => item.isPublished !== false)
                    .map((item) => ({
                        pickId: item.id,
                        rawgSlug: extractRawgKey(item.rawgSlug ?? item.slug ?? ''),
                        status: normalizeGameStatus(item.status),
                        platform: String(item.platform || '').trim(),
                        myRating: Number.isFinite(Number(item.myRating)) && item.myRating !== null && item.myRating !== ''
                            ? Number(item.myRating)
                            : null,
                        note: String(item.note || '').trim(),
                        order: Number.isFinite(Number(item.order)) ? Number(item.order) : Number.MAX_SAFE_INTEGER,
                    }))
                    .filter((item) => Boolean(item.rawgSlug))
                    .sort((a, b) => a.order - b.order);

                if (items.length === 0) {
                    setGames([]);
                    return;
                }

                const detailData = await fetchGameDetails(items);
                const gameMap = new Map();
                for (const game of Array.isArray(detailData) ? detailData : []) {
                    if (!game) continue;
                    if (game.requestedKey) gameMap.set(String(game.requestedKey).toLowerCase(), game);
                    if (game.slug) gameMap.set(String(game.slug).toLowerCase(), game);
                    if (game.id) gameMap.set(String(game.id), game);
                }

                const enrichedGames = items
                    .map((item) => {
                        const game = gameMap.get(item.rawgSlug);
                        if (!game) return null;
                        return {
                            ...game,
                            pickId: item.pickId,
                            status: item.status,
                            customPlatform: item.platform,
                            myRating: item.myRating,
                            note: item.note,
                            order: item.order,
                        };
                    })
                    .filter(Boolean);

                setGames(enrichedGames);
            } catch (error) {
                console.error('Error fetching games:', error);
                setGamesError(true);
                setGames([]);
            } finally {
                setLoadingGames(false);
            }
        };

        fetchGames();
        return undefined;
    }, [dbFirestore, loadingFirebase, shouldLoadGames]);

    useEffect(() => {
        if (!DISCORD_ID) return;
        let socket;
        let heartbeatInterval;

        const connectLanyard = () => {
            socket = new WebSocket('wss://api.lanyard.rest/socket');
            socket.onopen = () => {
                socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
            };
            socket.onmessage = (event) => {
                const message = JSON.parse(event.data);
                const { t, d, op } = message;
                if (op === 1) {
                    heartbeatInterval = setInterval(() => {
                        if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ op: 3 }));
                    }, d.heartbeat_interval);
                }
                if (t === 'INIT_STATE' || t === 'PRESENCE_UPDATE') {
                    setDiscordData((prev) => t === 'INIT_STATE' ? d : { ...prev, ...d });
                }
            };
            socket.onclose = () => clearInterval(heartbeatInterval);
        };
        connectLanyard();
        return () => {
            clearInterval(heartbeatInterval);
            if (socket) socket.close();
        };
    }, []);

    const getDiscordStatus = () => {
        if (!discordData) return { text: t('afk.offline'), color: 'bg-gray-500', isOnline: false, avatar: 'https://cdn-icons-png.flaticon.com/512/847/847969.png' };

        const statusColors = { online: 'bg-green-500', idle: 'bg-yellow-500', dnd: 'bg-red-500', offline: 'bg-gray-500' };
        const gameActivity = discordData.activities?.find(act => act.type === 0);

        if (gameActivity) {
            return {
                text: `${t('common.activity_using')} ${gameActivity.name}`,
                color: 'bg-blue-500', isOnline: true,
                gameDetails: gameActivity,
                avatar: `https://cdn.discordapp.com/avatars/${discordData.discord_user.id}/${discordData.discord_user.avatar}.png`
            };
        }
        return {
            text: t('common.activity_' + (['online', 'idle', 'dnd', 'offline'].includes(discordData.discord_status) ? discordData.discord_status : 'offline')),
            color: statusColors[discordData.discord_status] || 'bg-gray-500',
            isOnline: discordData.discord_status !== 'offline',
            avatar: `https://cdn.discordapp.com/avatars/${discordData.discord_user.id}/${discordData.discord_user.avatar}.png`
        };
    };
    const statusInfo = getDiscordStatus();

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.07 } } };
    const itemVariants = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: 'easeOut' } } };

    const groupMoviesByYear = (movieList) => {
        const grouped = {};
        movieList.forEach(movie => {
            const dateStr = movie.release_date || movie.first_air_date;
            if (!dateStr) return;
            const year = dateStr.split('-')[0];
            if (!grouped[year]) grouped[year] = [];
            grouped[year].push(movie);
        });
        return Object.entries(grouped).sort((a, b) => b[0] - a[0]);
    };

    const movieCount = movies.filter((entry) => normalizeMediaType(entry?.media_type) === 'movie').length;
    const seriesCount = movies.filter((entry) => normalizeMediaType(entry?.media_type) === 'tv').length;
    const filteredMovies = mediaFilter === 'all'
        ? movies
        : movies.filter((entry) => normalizeMediaType(entry?.media_type) === mediaFilter);
    const moviesByYear = groupMoviesByYear(filteredMovies);
    const visibleMovieGroups = showMovieArchive ? moviesByYear : moviesByYear.slice(0, 2);

    const getTmdbUrl = (item) => {
        const type = normalizeMediaType(item?.media_type);
        return `https://www.themoviedb.org/${type}/${item.id}`;
    };

    const getYearUnitLabel = () => {
        if (mediaFilter === 'tv') return t('afk.series_unit');
        if (mediaFilter === 'movie') return t('afk.films');
        return seriesCount > 0 ? t('afk.titles_unit') : t('afk.films');
    };

    useEffect(() => {
        return () => {
            if (reactionTimerRef.current) {
                clearTimeout(reactionTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        setReactionMessage(t('afk.reaction_game.message_ready'));
    }, [t]);

    useEffect(() => {
        try {
            localStorage.setItem('afk-reaction-leaderboard', JSON.stringify(reactionHistory.slice(0, 5)));
        } catch (error) {
            console.error('Unable to persist reaction leaderboard:', error);
        }
    }, [reactionHistory]);

    useEffect(() => {
        if (!shouldLoadLeaderboard) return undefined;

        const loadReactionLeaderboard = async () => {
            if (!dbFirestore) return;

            try {
                const leaderboardQuery = query(
                    collection(dbFirestore, 'reactionScores'),
                    orderBy('score', 'asc'),
                    limit(5)
                );
                const snapshot = await getDocs(leaderboardQuery);
                const scores = snapshot.docs.map((doc) => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        score: data.score,
                        initials: typeof data.initials === 'string' ? data.initials : 'RR',
                        createdAtMs: data.createdAt?.toMillis?.() || null,
                    };
                }).filter((item) => Number.isFinite(item.score));

                if (scores.length > 0) {
                    setReactionHistory(scores);
                }
            } catch (error) {
                console.error('Error loading reaction leaderboard:', error);
            }
        };

        loadReactionLeaderboard();
        return undefined;
    }, [dbFirestore, shouldLoadLeaderboard]);

    const startReactionGame = () => {
        if (reactionTimerRef.current) {
            clearTimeout(reactionTimerRef.current);
        }

        setReactionPhase('waiting');
        setReactionTime(null);
        setReactionMessage(t('afk.reaction_game.message_wait'));

        const delay = 1500 + Math.floor(Math.random() * 2500);
        reactionTimerRef.current = setTimeout(() => {
            reactionStartRef.current = performance.now();
            setReactionPhase('go');
            setReactionMessage(t('afk.reaction_game.message_go'));
        }, delay);
    };

    const handleReactionClick = async () => {
        if (reactionPhase === 'waiting') {
            if (reactionTimerRef.current) {
                clearTimeout(reactionTimerRef.current);
            }
            setReactionPhase('idle');
            setReactionMessage(t('afk.reaction_game.message_early'));
            return;
        }

        if (reactionPhase === 'go') {
            const elapsed = Math.round(performance.now() - reactionStartRef.current);
            setReactionTime(elapsed);
            setBestReactionTime((prev) => (prev === null || elapsed < prev ? elapsed : prev));
            setReactionSaved(false);
            setReactionPhase('result');
            setReactionMessage(`${elapsed} ms`);
            playSuccessTone();

            const entry = {
                score: elapsed,
                source: 'afk-reaction-time',
                initials: getReactionInitials(),
            };

            if (dbFirestore) {
                try {
                    await recordEngagement({ action: 'reaction', score: entry.score, initials: entry.initials });
                    setReactionSaved(true);

                    const leaderboardQuery = query(
                        collection(dbFirestore, 'reactionScores'),
                        orderBy('score', 'asc'),
                        limit(5)
                    );
                    const snapshot = await getDocs(leaderboardQuery);
                    const scores = snapshot.docs.map((doc) => {
                        const data = doc.data();
                        return {
                            id: doc.id,
                            score: data.score,
                            initials: typeof data.initials === 'string' ? data.initials : 'RR',
                            createdAtMs: data.createdAt?.toMillis?.() || null,
                        };
                    }).filter((item) => Number.isFinite(item.score));
                    setReactionHistory(scores);
                } catch (error) {
                    console.error('Error saving reaction score to Firestore:', error);
                }
            } else {
                setReactionHistory((prev) => [
                    ...prev,
                    { score: elapsed, date: new Date().toISOString() }
                ].sort((a, b) => a.score - b.score).slice(0, 5));
                setReactionSaved(true);
            }

            return;
        }

        startReactionGame();
    };

    const getMovieRating = (movie) => {
        const rating = Number(movie?.myRating ?? movie?.vote_average);
        return Number.isFinite(rating) ? rating.toFixed(1) : '-';
    };

    const gameCounts = {
        all: games.length,
        playing: games.filter((game) => game.status === 'playing').length,
        played: games.filter((game) => game.status === 'played').length,
        wishlist: games.filter((game) => game.status === 'wishlist').length,
    };

    const filteredGames = gameFilter === 'all'
        ? games
        : games.filter((game) => game.status === gameFilter);
    const visibleGames = showAllGames ? filteredGames : filteredGames.slice(0, INITIAL_VISIBLE_GAMES);

    const getGameScoreLabel = (game) => {
        if (Number.isFinite(game?.myRating)) return `${game.myRating.toFixed(1)}/10`;
        if (Number.isFinite(game?.rating) && game.rating > 0) return `${game.rating.toFixed(1)}/5`;
        return null;
    };

    const currentMoments = [
        {
            key: 'music',
            icon: 'fa-headphones',
            label: t('afk.afk_snapshot.musik.label'),
            description: t('afk.afk_snapshot.musik.desc'),
        },
        {
            key: 'game',
            icon: 'fa-gamepad',
            label: t('common.activity_label'),
            description: statusInfo.gameDetails?.name || t('afk.afk_snapshot.game.desc'),
        },
        {
            key: 'film',
            icon: 'fa-film',
            label: t('afk.afk_snapshot.film.label'),
            description: t('afk.afk_snapshot.film.desc'),
        },
    ];

    return (
        <PageTransition>
            <main className="bg-light dark:bg-dark min-h-screen pt-24 pb-20 transition-colors duration-300 relative overflow-hidden">
                <SEO title="AFK | Rafie Rojagat" description={t('afk.seo_desc')} url="https://rafierb.me/afk" />

                <div className="absolute inset-x-0 top-0 h-[500px] overflow-hidden pointer-events-none z-0" aria-hidden="true">
                    <div className={`afk-equalizer hidden md:flex ${isAfkHeaderVisible ? 'is-active' : ''}`}>
                        {AMBIENT_EQUALIZER_BARS.map((height, index) => (
                            <span
                                key={height + index}
                                className="afk-equalizer-bar"
                                style={{
                                    height: `${height}px`,
                                    '--afk-delay': `${index * -0.16}s`,
                                    '--afk-duration': `${1.8 + (index % 4) * 0.22}s`,
                                }}
                            />
                        ))}
                    </div>

                    <div className={`afk-film-strip hidden sm:grid ${isAfkHeaderVisible ? 'is-active' : ''}`}>
                        {AMBIENT_FILM_FRAMES.map((_, index) => (
                            <span key={index} className="afk-film-frame" />
                        ))}
                    </div>
                </div>

                <div className="container mx-auto px-4 max-w-6xl relative z-10">
                    <header ref={afkHeaderRef} className="text-center max-w-3xl mx-auto pt-2 mb-9">
                        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary mb-4" aria-hidden="true">
                            <Icon className="fas fa-gamepad text-lg" />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-dark dark:text-white mb-2">/afk</h1>
                        <p className="text-gray-600 dark:text-gray-300 font-semibold text-base md:text-lg">{t('afk.subtitle')}</p>
                        <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mt-3 max-w-2xl mx-auto leading-relaxed">
                            {t('afk.intro_line1')} {t('afk.intro_line2')}
                        </p>
                    </header>

                    <motion.div className="space-y-16" variants={containerVariants} initial="hidden" animate="visible">
                        <motion.section variants={itemVariants} className="border-y border-slate-200 dark:border-slate-700 py-5">
                            <div className="grid gap-5 md:grid-cols-[180px_1fr] md:items-center">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.22em] text-primary font-bold">{t('afk.afk_snapshot.label')}</p>
                                    <h2 className="text-lg font-bold text-dark dark:text-white mt-1">{t('afk.afk_snapshot.title')}</h2>
                                </div>
                                <div className="grid sm:grid-cols-3 sm:divide-x divide-slate-200 dark:divide-slate-700">
                                    {currentMoments.map((moment) => (
                                        <div key={moment.key} className="flex items-center gap-3 py-2 sm:px-5 first:sm:pl-0 last:sm:pr-0 min-w-0">
                                            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-primary" aria-hidden="true">
                                                <Icon className={`fas ${moment.icon} text-sm`} />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-[11px] uppercase tracking-wider text-gray-500 dark:text-gray-400">{moment.label}</p>
                                                <p className="text-sm font-bold text-dark dark:text-white truncate">{moment.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.section>

                        <motion.section ref={musicSectionRef} variants={itemVariants} className="border-t border-slate-200 dark:border-slate-700 pt-8">
                            <div className="flex items-start gap-4 mb-7">
                                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-green-500/10 text-green-600 dark:text-green-400" aria-hidden="true">
                                    <Icon className="fab fa-spotify text-xl" />
                                </span>
                                <div>
                                    <h2 className="text-2xl font-bold text-dark dark:text-white">{t('afk.spotify')}</h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">{t('afk.music_note')}</p>
                                </div>
                            </div>

                            {shouldLoadMusic ? (
                                <Suspense fallback={<div className="h-56 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />}>
                                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start">
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">{t('afk.now_playing')}</h3>
                                            <SpotifyNowPlaying />
                                        </div>
                                        <SpotifyTopTracks />
                                    </div>
                                </Suspense>
                            ) : (
                                <div className="h-56 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
                            )}
                        </motion.section>

                        <motion.section ref={cinemaSectionRef} variants={itemVariants} className="border-t border-slate-200 dark:border-slate-700 pt-8">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400" aria-hidden="true">
                                        <Icon className="fas fa-film text-lg" />
                                    </span>
                                    <div>
                                        <h2 className="text-2xl font-bold text-dark dark:text-white">{t('afk.cinema_log')}</h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">{t('afk.cinema_note')}</p>
                                    </div>
                                </div>

                                {!loadingMovies && movies.length > 0 && (
                                    <div
                                        role="tablist"
                                        aria-label={t('afk.cinema_log')}
                                        className="inline-flex self-start sm:self-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 p-1"
                                    >
                                        {[
                                            { key: 'all', label: t('afk.media_filters.all'), count: movies.length },
                                            { key: 'movie', label: t('afk.media_filters.movie'), count: movieCount },
                                            { key: 'tv', label: t('afk.media_filters.tv'), count: seriesCount },
                                        ].map((option) => {
                                            const active = mediaFilter === option.key;
                                            return (
                                                <button
                                                    key={option.key}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    onClick={() => {
                                                        setMediaFilter(option.key);
                                                        setShowMovieArchive(false);
                                                    }}
                                                    className={`relative rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                                        active
                                                            ? 'text-white dark:text-slate-950'
                                                            : 'text-gray-600 hover:text-dark dark:text-gray-300 dark:hover:text-white'
                                                    }`}
                                                >
                                                    {active && (
                                                        <motion.span
                                                            layoutId="afk-cinema-filter"
                                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                                            className="absolute inset-0 rounded-lg bg-slate-900 dark:bg-white"
                                                        />
                                                    )}
                                                    <span className="relative z-10 inline-flex items-center gap-1.5">
                                                        <span>{option.label}</span>
                                                        <span className={`font-mono text-[11px] ${active ? 'opacity-80' : 'opacity-60'}`}>
                                                            {option.count}
                                                        </span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {loadingMovies ? (
                                <div className="grid gap-6 md:grid-cols-2">
                                    {[0, 1].map((item) => <div key={item} className="h-72 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />)}
                                </div>
                            ) : moviesByYear.length === 0 ? (
                                <div className="text-sm text-gray-500 dark:text-gray-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl px-5 py-8 text-center">
                                    {moviesError
                                        ? t('afk.movies_unavailable')
                                        : mediaFilter === 'tv'
                                            ? t('afk.no_series')
                                            : t('afk.no_movies')}
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-10">
                                        {visibleMovieGroups.map(([year, yearMovies]) => {
                                            const favorite = yearMovies.find((movie) => movie.isFavorite);
                                            const otherMovies = yearMovies.filter((movie) => !movie.isFavorite);

                                            return (
                                                <div key={year}>
                                                    <div className="flex items-baseline gap-3 mb-4">
                                                        <h3 className="text-3xl font-black text-dark dark:text-white">{year}</h3>
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">{yearMovies.length} {getYearUnitLabel()}</span>
                                                    </div>
                                                    <div className={`grid gap-4 ${favorite ? 'lg:grid-cols-[1.35fr_1fr]' : ''}`}>
                                                        {favorite && (
                                                            <a href={getTmdbUrl(favorite)} target="_blank" rel="noreferrer" className="relative aspect-video overflow-hidden rounded-xl group bg-slate-200 dark:bg-slate-800">
                                                                {(favorite.backdrop_path || favorite.poster_path) && (
                                                                    <img
                                                                        src={`https://image.tmdb.org/t/p/w780${favorite.backdrop_path || favorite.poster_path}`}
                                                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                        loading="lazy"
                                                                        alt={favorite.title}
                                                                    />
                                                                )}
                                                                {normalizeMediaType(favorite.media_type) === 'tv' && (
                                                                    <span className="absolute left-3 top-3 rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                                                                        {t('afk.series_badge')}
                                                                        {favorite.number_of_seasons ? ` · ${t('afk.seasons_short', { count: favorite.number_of_seasons })}` : ''}
                                                                    </span>
                                                                )}
                                                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                                                                <div className="absolute inset-x-0 bottom-0 p-4">
                                                                    <div className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-1">
                                                                        <Icon className="fas fa-star" aria-hidden="true" />
                                                                        <span>{t('afk.best_year')} · {getMovieRating(favorite)}</span>
                                                                    </div>
                                                                    <h4 className="text-lg font-black text-white line-clamp-1">{favorite.title}</h4>
                                                                </div>
                                                            </a>
                                                        )}

                                                        {otherMovies.length > 0 && (
                                                            <div className={`grid grid-cols-2 min-[400px]:grid-cols-3 gap-3 ${favorite ? '' : 'sm:grid-cols-4 lg:grid-cols-6'}`}>
                                                                {otherMovies.map((movie) => {
                                                                    const isSeries = normalizeMediaType(movie.media_type) === 'tv';
                                                                    return (
                                                                        <a key={getMediaKey(movie)} href={getTmdbUrl(movie)} target="_blank" rel="noreferrer" className="relative aspect-[2/3] overflow-hidden rounded-lg group bg-slate-200 dark:bg-slate-800">
                                                                            {movie.poster_path && (
                                                                                <img
                                                                                    src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                                                                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                                                    loading="lazy"
                                                                                    alt={movie.title}
                                                                                />
                                                                            )}
                                                                            {isSeries && (
                                                                                <span className="absolute left-2 top-2 rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                                                                                    {t('afk.series_badge')}
                                                                                </span>
                                                                            )}
                                                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />
                                                                            <div className="absolute inset-x-0 bottom-0 p-2 text-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                                                                <p className="text-[11px] leading-tight font-bold text-white line-clamp-2">{movie.title}</p>
                                                                                <p className="text-[10px] text-amber-300 mt-1">
                                                                                    <Icon className="fas fa-star mr-1" aria-hidden="true" />
                                                                                    {getMovieRating(movie)}
                                                                                    {isSeries && movie.number_of_seasons ? ` · ${t('afk.seasons_short', { count: movie.number_of_seasons })}` : ''}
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

                                    {moviesByYear.length > 2 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowMovieArchive((current) => !current)}
                                            className="mt-8 inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-bold text-dark dark:text-white hover:border-primary hover:text-primary transition-colors"
                                            aria-expanded={showMovieArchive}
                                        >
                                            <Icon className={`fas ${showMovieArchive ? 'fa-chevron-up' : 'fa-box-archive'}`} aria-hidden="true" />
                                            {showMovieArchive ? t('afk.hide_archive') : t('afk.show_archive', { count: moviesByYear.length - 2 })}
                                        </button>
                                    )}
                                </>
                            )}
                        </motion.section>

                        <motion.section variants={itemVariants} className="border-y border-slate-200 dark:border-slate-700 py-5">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                <div className="relative h-12 w-12 flex-none self-start">
                                    <img src={statusInfo.avatar} alt="Discord avatar" className="h-12 w-12 rounded-full object-cover bg-slate-200 dark:bg-slate-800" />
                                    <span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-light dark:border-dark ${statusInfo.color}`} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 font-bold">{t('afk.status_check')}</p>
                                    <p className="font-bold text-dark dark:text-white truncate">{statusInfo.text}</p>
                                    {statusInfo.gameDetails && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{statusInfo.gameDetails.details || statusInfo.gameDetails.state}</p>
                                    )}
                                </div>
                                <div className="inline-flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 sm:ml-auto">
                                    <Icon className="fab fa-discord text-indigo-500 text-base" aria-hidden="true" />
                                    <span>{statusInfo.isOnline ? t('afk.currently_live') : t('afk.chilling')}</span>
                                </div>
                            </div>
                        </motion.section>

                        <motion.section ref={gamesSectionRef} variants={itemVariants} className="border-t border-slate-200 dark:border-slate-700 pt-8">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                                        <Icon className="fas fa-gamepad text-lg" />
                                    </span>
                                    <div>
                                        <h2 className="text-2xl font-bold text-dark dark:text-white">{t('afk.game_log')}</h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">{t('afk.game_note')}</p>
                                    </div>
                                </div>

                                {!loadingGames && games.length > 0 && (
                                    <div
                                        role="tablist"
                                        aria-label={t('afk.game_log')}
                                        className="inline-flex flex-wrap self-start sm:self-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 p-1 gap-0.5"
                                    >
                                        {[
                                            { key: 'all', label: t('afk.game_filters.all'), count: gameCounts.all },
                                            { key: 'playing', label: t('afk.game_filters.playing'), count: gameCounts.playing },
                                            { key: 'played', label: t('afk.game_filters.played'), count: gameCounts.played },
                                            { key: 'wishlist', label: t('afk.game_filters.wishlist'), count: gameCounts.wishlist },
                                        ].map((option) => {
                                            const active = gameFilter === option.key;
                                            return (
                                                <button
                                                    key={option.key}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    onClick={() => {
                                                        setGameFilter(option.key);
                                                        setShowAllGames(false);
                                                    }}
                                                    className={`relative rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                                        active
                                                            ? 'text-white dark:text-slate-950'
                                                            : 'text-gray-600 hover:text-dark dark:text-gray-300 dark:hover:text-white'
                                                    }`}
                                                >
                                                    {active && (
                                                        <motion.span
                                                            layoutId="afk-game-filter"
                                                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                                            className="absolute inset-0 rounded-lg bg-slate-900 dark:bg-white"
                                                        />
                                                    )}
                                                    <span className="relative z-10 inline-flex items-center gap-1.5">
                                                        <span>{option.label}</span>
                                                        <span className={`font-mono text-[11px] ${active ? 'opacity-80' : 'opacity-60'}`}>
                                                            {option.count}
                                                        </span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {loadingGames ? (
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {[0, 1, 2].map((item) => (
                                        <div key={item} className="h-64 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
                                    ))}
                                </div>
                            ) : filteredGames.length === 0 ? (
                                <div className="text-sm text-gray-500 dark:text-gray-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl px-5 py-8 text-center">
                                    {gamesError
                                        ? t('afk.games_unavailable')
                                        : games.length === 0
                                            ? t('afk.no_games')
                                            : t('afk.no_games_in_tab')}
                                </div>
                            ) : (
                                <>
                                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                        {visibleGames.map((game) => {
                                            const releaseYear = game.released ? game.released.split('-')[0] : '';
                                            const platformText = game.customPlatform || (Array.isArray(game.platforms) ? game.platforms.slice(0, 2).join(', ') : '');
                                            const scoreLabel = getGameScoreLabel(game);
                                            const statusStyle =
                                                game.status === 'playing'
                                                    ? 'bg-emerald-950/85 text-emerald-300'
                                                    : game.status === 'wishlist'
                                                        ? 'bg-amber-950/85 text-amber-200'
                                                        : 'bg-slate-950/85 text-white';

                                            return (
                                                <a
                                                    key={game.pickId || game.slug}
                                                    href={`https://rawg.io/games/${game.slug}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="group flex flex-col overflow-hidden rounded-xl border border-stone-200/90 bg-white transition hover:border-primary/50 hover:shadow-sm dark:border-white/10 dark:bg-darkLight"
                                                >
                                                    <div className="relative aspect-video w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                                                        {game.background_image && (
                                                            <GameCoverImage key={game.background_image} src={game.background_image} alt={game.name} />
                                                        )}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                                                        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${statusStyle}`}>
                                                            {game.status === 'playing' && (
                                                                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                                                            )}
                                                            <span>{t(`afk.game_status.${game.status}`)}</span>
                                                        </span>
                                                        {scoreLabel && (
                                                            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-slate-950/80 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300 backdrop-blur-sm">
                                                                <Icon className="fas fa-star text-[10px]" aria-hidden="true" />
                                                                <span>{scoreLabel}</span>
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-1 flex-col p-4">
                                                        <h3 className="text-base font-bold text-dark dark:text-white line-clamp-1 group-hover:text-primary transition-colors">
                                                            {game.name}
                                                        </h3>
                                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                                                            {[releaseYear, ...(Array.isArray(game.genres) ? game.genres.slice(0, 2) : [])]
                                                                .filter(Boolean)
                                                                .join(' · ')}
                                                        </p>
                                                        {platformText && (
                                                            <p className="mt-2 inline-flex w-fit items-center rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-medium text-stone-600 dark:bg-slate-800 dark:text-slate-300">
                                                                {platformText}
                                                            </p>
                                                        )}
                                                        {game.note && (
                                                            <p className="mt-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300 line-clamp-2">
                                                                {game.note}
                                                            </p>
                                                        )}
                                                    </div>
                                                </a>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                                        {filteredGames.length > INITIAL_VISIBLE_GAMES ? (
                                            <button
                                                type="button"
                                                onClick={() => setShowAllGames((current) => !current)}
                                                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2 text-xs font-bold text-dark dark:text-white hover:border-primary hover:text-primary transition-colors"
                                                aria-expanded={showAllGames}
                                            >
                                                <Icon className={`fas ${showAllGames ? 'fa-chevron-up' : 'fa-chevron-down'}`} aria-hidden="true" />
                                                {showAllGames
                                                    ? t('afk.show_less_games')
                                                    : t('afk.show_more_games', { count: filteredGames.length - INITIAL_VISIBLE_GAMES })}
                                            </button>
                                        ) : <span />}
                                        <p className="text-[11px] text-gray-400 dark:text-slate-500">
                                            {t('afk.game_attribution')}{' '}
                                            <a href="https://rawg.io" target="_blank" rel="noreferrer" className="underline hover:text-primary">
                                                RAWG
                                            </a>
                                        </p>
                                    </div>
                                </>
                            )}
                        </motion.section>

                        <motion.section ref={reactionSectionRef} variants={itemVariants} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-5 md:p-7 shadow-sm">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-6">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400" aria-hidden="true">
                                        <Icon className="fas fa-bolt" />
                                    </span>
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400 font-bold mb-1">{t('afk.playful_break')}</p>
                                        <h2 className="text-2xl font-bold text-dark dark:text-white">{t('afk.reaction_game.title')}</h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('afk.reaction_game.subtitle')}</p>
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 sm:text-right">
                                    <p>{t('afk.reaction_game.best')}: <span className="font-bold text-dark dark:text-white">{bestReactionTime !== null ? `${bestReactionTime} ms` : t('afk.no_score')}</span></p>
                                    {reactionTime !== null && <p className="mt-1">{t('afk.reaction_game.last')}: <span className="font-bold text-dark dark:text-white">{reactionTime} ms</span></p>}
                                </div>
                            </div>

                            <div className="grid gap-7 md:grid-cols-[1.1fr_0.9fr] md:items-start">
                                <div className="flex flex-col items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={handleReactionClick}
                                        className={`w-full min-h-[120px] rounded-xl border-2 px-4 font-black text-lg md:text-xl transition-colors duration-200 ${
                                            reactionPhase === 'go'
                                                ? 'bg-green-500 border-green-400 text-white'
                                                : reactionPhase === 'waiting'
                                                    ? 'bg-red-500 border-red-400 text-white'
                                                    : 'bg-slate-900 dark:bg-slate-700 border-slate-700 dark:border-slate-600 text-white hover:bg-slate-800'
                                        }`}
                                    >
                                        {reactionPhase === 'idle' && t('afk.reaction_game.start_btn')}
                                        {reactionPhase === 'waiting' && t('afk.reaction_game.waiting_btn')}
                                        {reactionPhase === 'go' && t('afk.reaction_game.go_btn')}
                                        {reactionPhase === 'result' && t('afk.reaction_game.retry_btn')}
                                    </button>

                                    <AnimatePresence mode="wait">
                                        <motion.p key={reactionMessage} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="min-h-5 text-sm text-gray-600 dark:text-gray-300 text-center">
                                            {reactionMessage}
                                        </motion.p>
                                    </AnimatePresence>

                                    <AnimatePresence>
                                        {reactionSaved && (
                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-xs font-bold text-green-600 dark:text-green-400">
                                                {t('afk.reaction_game.message_saved')}
                                            </motion.p>
                                        )}
                                    </AnimatePresence>

                                    <div className="flex flex-wrap justify-center gap-3">
                                        <button type="button" onClick={startReactionGame} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors">
                                            <Icon className="fas fa-rotate-right" aria-hidden="true" />{t('afk.reaction_game.restart_btn')}
                                        </button>
                                        <button type="button" onClick={() => { if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current); setReactionPhase('idle'); setReactionTime(null); setReactionMessage(t('afk.reaction_game.message_ready')); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-bold text-dark dark:text-white hover:border-primary hover:text-primary transition-colors">
                                            <Icon className="fas fa-eraser" aria-hidden="true" />{t('afk.reaction_game.reset_btn')}
                                        </button>
                                    </div>
                                </div>

                                <div className="md:border-l md:border-slate-200 md:dark:border-slate-700 md:pl-7">
                                    <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400 font-bold mb-3">{t('afk.reaction_game.leaderboard.title')}</p>
                                    {reactionHistory.length === 0 ? (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">{t('afk.reaction_game.leaderboard.empty')}</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {reactionHistory.map((entry, index) => (
                                                <motion.div key={`${entry.id || entry.date || entry.score}-${index}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, delay: index * 0.03 }} className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-black ${index === 0 ? 'bg-amber-400 text-black' : 'bg-slate-100 dark:bg-slate-700 text-dark dark:text-white'}`}>
                                                            {entry.initials || 'RR'}
                                                        </span>
                                                        <span className="text-sm font-bold text-dark dark:text-white">#{index + 1}</span>
                                                        {index === 0 && <Icon className="fas fa-crown text-amber-500 text-xs" aria-label={t('afk.reaction_game.leaderboard.champion')} />}
                                                    </div>
                                                    <span className="text-sm font-mono text-primary font-bold">{entry.score} ms</span>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.section>

                        <motion.section ref={watchlistSectionRef} variants={itemVariants} className="border-t border-slate-200 dark:border-slate-700 pt-8">
                            <div className="flex items-start gap-4 mb-7">
                                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-400" aria-hidden="true">
                                    <Icon className="fas fa-bookmark" />
                                </span>
                                <div>
                                    <h2 className="text-2xl font-bold text-dark dark:text-white">{t('afk.want_to_watch')}</h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">{t('afk.watchlist_note')}</p>
                                </div>
                            </div>

                            {loadingWatchlist ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {[0, 1].map((item) => <div key={item} className="h-36 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />)}
                                </div>
                            ) : watchlist.length === 0 ? (
                                <div className="text-sm text-gray-500 dark:text-gray-400 rounded-xl border border-dashed border-gray-300 dark:border-slate-700 px-5 py-8 text-center">
                                    {t(watchlistError ? 'afk.movies_unavailable' : 'afk.no_watchlist')}
                                </div>
                            ) : (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {watchlist.map((movie, index) => {
                                        const isSeries = normalizeMediaType(movie.media_type) === 'tv';
                                        const releaseYear = (movie.release_date || movie.first_air_date || '').split('-')[0];
                                        return (
                                            <a key={movie.watchId || getMediaKey(movie)} href={getTmdbUrl(movie)} target="_blank" rel="noreferrer" className="group flex gap-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-3 hover:border-primary/50 transition-colors">
                                                {movie.poster_path && (
                                                    <img src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`} className="w-20 h-28 rounded-lg object-cover" loading="lazy" alt={movie.title} />
                                                )}
                                                <div className="min-w-0 py-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <p className="text-xs uppercase tracking-wider text-primary font-bold">#{index + 1}</p>
                                                        {isSeries && (
                                                            <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white dark:bg-white dark:text-slate-950">
                                                                {t('afk.series_badge')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h4 className="text-base md:text-lg font-extrabold text-dark dark:text-white line-clamp-1 group-hover:text-primary transition-colors">{movie.title}</h4>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                        <Icon className="fas fa-star text-amber-500 mr-1" aria-hidden="true" />{getMovieRating(movie)}
                                                        {releaseYear ? ` · ${releaseYear}` : ''}
                                                        {isSeries && movie.number_of_seasons ? ` · ${t('afk.seasons', { count: movie.number_of_seasons })}` : ''}
                                                    </p>
                                                    {movie.note && <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 line-clamp-2">{movie.note}</p>}
                                                </div>
                                            </a>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.section>
                    </motion.div>
                </div>
            </main>
        </PageTransition>
    );
};

export default AfkPage;
