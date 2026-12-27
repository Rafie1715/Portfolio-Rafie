import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import {
  ArrowLeft,
  ExternalLink,
  Film,
  LoaderCircle,
  Plus,
  RefreshCw,
  Save,
  Star,
  Trash2,
  Tv,
} from "lucide-react";
import {
  AdminField,
  AdminSection,
  AdminToggleCard,
  adminInputClass,
  adminTextareaClass,
} from "../../components/admin/AdminFormPrimitives";
import { useFirebaseInit } from "../../hooks/useFirebaseInit";
import { useToast } from "../../hooks/useToast";
import { normalizeMediaType, parsePersonalRating } from "../../utils/movieApi";

const defaultFormState = {
  movieId: "",
  mediaType: "movie",
  note: "",
  order: "",
  myRating: "",
  isFavorite: false,
  isPublished: true,
};

const normalizeOrder = (value, fallback = Number.MAX_SAFE_INTEGER) => {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return fallback;
};

const ManageMoviePicks = () => {
  const { dbFirestore } = useFirebaseInit("dbFirestore");
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("picks");
  const [listFilter, setListFilter] = useState("all");
  const [picks, setPicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [savingId, setSavingId] = useState("");
  const [form, setForm] = useState(defaultFormState);

  const isWatchlist = activeTab === "watchlist";
  const collectionName = isWatchlist ? "movieWatchlist" : "moviePicks";
  const tabLabel = isWatchlist ? "Want to Watch (Watchlist)" : "Sudah Ditonton (Rafie's Picks)";
  const addTitle = isWatchlist ? "Tambah ke Watchlist" : "Tambah Film / Series Pilihan";
  const listTitle = isWatchlist ? "Daftar Watchlist Tersimpan" : "Daftar Film & Series Tersimpan";
  const itemLabel = isWatchlist ? "item watchlist" : "tontonan pilihan";
  const isFormSeries = form.mediaType === "tv";

  const fetchPicks = useCallback(
    async ({ silent = false } = {}) => {
      if (!dbFirestore) return;

      try {
        setLoading(true);
        const snapshot = await getDocs(collection(dbFirestore, collectionName));
        const list = snapshot.docs
          .map((entry) => ({ id: entry.id, ...entry.data() }))
          .sort((a, b) => {
            const orderDiff = normalizeOrder(a?.order) - normalizeOrder(b?.order);
            if (orderDiff !== 0) return orderDiff;

            const left = a?.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
            const right = b?.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
            return right - left;
          })
          .map((item) => {
            const ratingValue = parsePersonalRating(item.myRating);
            return {
              ...item,
              movieId: Number(item.movieId || 0),
              mediaType: normalizeMediaType(item.mediaType),
              note: item.note || "",
              order: Number.isFinite(Number(item.order)) ? Number(item.order) : "",
              myRating: ratingValue !== null ? String(ratingValue) : "",
              isFavorite: Boolean(item.isFavorite),
              isPublished: item.isPublished !== false,
            };
          });

        setPicks(list);
        if (!silent) {
          showToast({
            type: "success",
            title: "Daftar diperbarui",
            message: `Data ${isWatchlist ? "watchlist" : "film & series pilihan"} terbaru berhasil dimuat.`,
            duration: 2200,
          });
        }
      } catch (error) {
        console.error(`Error fetching ${collectionName}:`, error);
        showToast({
          type: "error",
          title: "Gagal memuat data",
          message: `Tidak dapat mengambil data ${isWatchlist ? "watchlist" : "film & series"} dari Firestore.`,
        });
      } finally {
        setLoading(false);
      }
    },
    [collectionName, dbFirestore, isWatchlist, showToast]
  );

  useEffect(() => {
    fetchPicks({ silent: true });
  }, [fetchPicks]);

  const publishedCount = useMemo(
    () => picks.filter((item) => item.isPublished !== false).length,
    [picks]
  );

  const favoriteCount = useMemo(
    () => picks.filter((item) => Boolean(item.isFavorite)).length,
    [picks]
  );

  const movieCount = useMemo(
    () => picks.filter((item) => normalizeMediaType(item.mediaType) === "movie").length,
    [picks]
  );

  const seriesCount = useMemo(
    () => picks.filter((item) => normalizeMediaType(item.mediaType) === "tv").length,
    [picks]
  );

  const visiblePicks = useMemo(
    () =>
      listFilter === "all"
        ? picks
        : listFilter === "favorite"
          ? picks.filter((item) => Boolean(item.isFavorite))
          : picks.filter((item) => normalizeMediaType(item.mediaType) === listFilter),
    [listFilter, picks]
  );

  const resetForm = () => {
    setForm((prev) => ({
      ...defaultFormState,
      mediaType: prev.mediaType,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!dbFirestore || submitting) return;

    const movieId = Number.parseInt(form.movieId, 10);
    if (!Number.isFinite(movieId) || movieId <= 0) {
      showToast({
        type: "error",
        title: "TMDB ID tidak valid",
        message: isFormSeries
          ? "Masukkan angka TMDB TV / Series ID yang valid (contoh: 1396)."
          : "Masukkan angka TMDB Movie ID yang valid (contoh: 299534).",
      });
      return;
    }

    const orderValue = form.order.trim() === "" ? null : Number.parseInt(form.order, 10);
    if (orderValue !== null && (!Number.isFinite(orderValue) || orderValue < 1)) {
      showToast({
        type: "error",
        title: "Urutan tidak valid",
        message: "Urutan tampil harus berupa angka 1 atau lebih.",
      });
      return;
    }

    let parsedRating = null;
    if (!isWatchlist && form.myRating.trim() !== "") {
      parsedRating = parsePersonalRating(form.myRating);
      if (parsedRating === null) {
        showToast({
          type: "error",
          title: "Rating tidak valid",
          message: "Masukkan rating pribadi antara 0 sampai 10 (contoh: 9.2).",
        });
        return;
      }
    }

    const mediaType = normalizeMediaType(form.mediaType);

    try {
      setSubmitting(true);

      const payload = {
        movieId,
        mediaType,
        note: form.note.trim(),
        order: orderValue ?? picks.length + 1,
        isPublished: form.isPublished,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (!isWatchlist) {
        payload.isFavorite = Boolean(form.isFavorite);
        payload.myRating = parsedRating;
      }

      const docRef = await addDoc(collection(dbFirestore, collectionName), payload);

      setPicks((prev) =>
        [
          ...prev,
          {
            ...payload,
            id: docRef.id,
            myRating: parsedRating !== null ? String(parsedRating) : "",
            isFavorite: Boolean(payload.isFavorite),
          },
        ].sort((a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order))
      );
      resetForm();
      showToast({
        type: "success",
        title: isWatchlist
          ? "Watchlist ditambahkan"
          : mediaType === "tv"
            ? "Series ditambahkan"
            : "Film ditambahkan",
        message: isWatchlist
          ? `${mediaType === "tv" ? "Series" : "Film"} berhasil dimasukkan ke daftar Want to Watch.`
          : `${mediaType === "tv" ? "Series" : "Film"} berhasil dimasukkan ke daftar Rafie's Picks.`,
      });
    } catch (error) {
      console.error(`Error adding ${itemLabel}:`, error);
      showToast({
        type: "error",
        title: "Gagal menambahkan",
        message: `Tidak dapat menambahkan ${itemLabel}.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async (pick) => {
    if (!dbFirestore || savingId) return;

    const movieId = Number.parseInt(String(pick.movieId), 10);
    const orderValue = Number.parseInt(String(pick.order), 10);
    const mediaType = normalizeMediaType(pick.mediaType);

    if (!Number.isFinite(movieId) || movieId <= 0) {
      showToast({
        type: "error",
        title: "TMDB ID tidak valid",
        message: "Masukkan angka TMDB ID yang valid.",
      });
      return;
    }

    if (!Number.isFinite(orderValue) || orderValue < 1) {
      showToast({
        type: "error",
        title: "Urutan tidak valid",
        message: "Urutan tampil harus berupa angka 1 atau lebih.",
      });
      return;
    }

    let parsedRating = null;
    if (!isWatchlist && String(pick.myRating || "").trim() !== "") {
      parsedRating = parsePersonalRating(pick.myRating);
      if (parsedRating === null) {
        showToast({
          type: "error",
          title: "Rating tidak valid",
          message: "Masukkan rating pribadi antara 0 sampai 10 (contoh: 9.2).",
        });
        return;
      }
    }

    try {
      setSavingId(pick.id);
      const updatePayload = {
        movieId,
        mediaType,
        note: String(pick.note || "").trim(),
        order: orderValue,
        isPublished: pick.isPublished !== false,
        updatedAt: new Date(),
      };

      if (!isWatchlist) {
        updatePayload.isFavorite = Boolean(pick.isFavorite);
        updatePayload.myRating = parsedRating;
      }

      await updateDoc(doc(dbFirestore, collectionName, pick.id), updatePayload);

      setPicks((prev) =>
        [...prev]
          .map((item) =>
            item.id === pick.id
              ? {
                  ...item,
                  movieId,
                  mediaType,
                  note: String(pick.note || "").trim(),
                  order: orderValue,
                  isFavorite: Boolean(pick.isFavorite),
                  myRating: parsedRating !== null ? String(parsedRating) : "",
                }
              : item
          )
          .sort((a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order))
      );

      showToast({
        type: "success",
        title: "Perubahan disimpan",
        message: `${mediaType === "tv" ? "Series" : "Film"} berhasil diperbarui.`,
      });
    } catch (error) {
      console.error(`Error updating ${itemLabel}:`, error);
      showToast({
        type: "error",
        title: "Gagal menyimpan",
        message: `Tidak dapat memperbarui ${itemLabel}.`,
      });
    } finally {
      setSavingId("");
    }
  };

  const handleToggleFavorite = async (pick) => {
    if (!dbFirestore || savingId || isWatchlist) return;

    const nextState = !pick.isFavorite;
    try {
      setSavingId(pick.id);
      await updateDoc(doc(dbFirestore, collectionName, pick.id), {
        isFavorite: nextState,
        updatedAt: new Date(),
      });
      setPicks((prev) =>
        prev.map((item) => (item.id === pick.id ? { ...item, isFavorite: nextState } : item))
      );
      showToast({
        type: "success",
        title: nextState ? "Ditandai Best of the Year" : "Dilepas dari Best of the Year",
        message: nextState
          ? "Judul ini akan tampil sebagai kartu utama di tahun rilisnya pada halaman AFK."
          : "Judul dikembalikan ke tampilan poster biasa.",
      });
    } catch (error) {
      console.error("Error toggling Best of the Year state:", error);
      showToast({
        type: "error",
        title: "Gagal memperbarui",
        message: "Tidak dapat mengubah status Best of the Year.",
      });
    } finally {
      setSavingId("");
    }
  };

  const handleTogglePublish = async (pick) => {
    if (!dbFirestore || savingId) return;

    const nextState = pick.isPublished === false;
    try {
      setSavingId(pick.id);
      await updateDoc(doc(dbFirestore, collectionName, pick.id), {
        isPublished: nextState,
        updatedAt: new Date(),
      });
      setPicks((prev) =>
        prev.map((item) => (item.id === pick.id ? { ...item, isPublished: nextState } : item))
      );
      showToast({
        type: "success",
        title: nextState ? "Tontonan ditampilkan" : "Tontonan disembunyikan",
        message: nextState
          ? "Judul kini tampil di halaman AFK."
          : "Judul disembunyikan dari halaman AFK.",
      });
    } catch (error) {
      console.error(`Error toggling ${itemLabel} publish state:`, error);
      showToast({
        type: "error",
        title: "Gagal mengubah status",
        message: "Tidak dapat mengubah status tayang.",
      });
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (id) => {
    if (!dbFirestore || deletingId) return;
    if (!window.confirm(`Hapus ${itemLabel} ini dari daftar?`)) return;

    try {
      setDeletingId(id);
      await deleteDoc(doc(dbFirestore, collectionName, id));
      setPicks((prev) => prev.filter((item) => item.id !== id));
      showToast({
        type: "success",
        title: "Berhasil dihapus",
        message: `${isWatchlist ? "Item watchlist" : "Judul pilihan"} berhasil dihapus.`,
      });
    } catch (error) {
      console.error(`Error deleting ${itemLabel}:`, error);
      showToast({
        type: "error",
        title: "Gagal menghapus",
        message: `Tidak dapat menghapus ${itemLabel}.`,
      });
    } finally {
      setDeletingId("");
    }
  };

  const updateDraft = (id, key, value) => {
    setPicks((prev) => prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)));
  };

  return (
    <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <Link
              to="/admin/dashboard"
              aria-label="Kembali ke dashboard"
              className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-300 dark:hover:border-white/30"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                Admin · Film & Series AFK
              </p>
              <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
                Kelola Film & Series
              </h1>
              <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                Atur film maupun serial TV yang tampil di halaman AFK, tandai Best of the Year, serta isi rating pribadi dan catatan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
            <Link
              to="/admin/cinema-log-preview"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-200 dark:hover:border-white/30"
            >
              <span>Pratinjau AFK</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => fetchPicks()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-200 dark:hover:border-white/30"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex self-start rounded-xl border border-stone-200 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-darkLight">
            <button
              type="button"
              onClick={() => {
                setActiveTab("picks");
                setListFilter("all");
              }}
              className={`min-h-10 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                !isWatchlist
                  ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                  : "text-stone-600 hover:text-stone-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Sudah Ditonton
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("watchlist");
                setListFilter("all");
              }}
              className={`min-h-10 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                isWatchlist
                  ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                  : "text-stone-600 hover:text-stone-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Ingin Ditonton (Watchlist)
            </button>
          </div>

          <div className={`grid grid-cols-2 gap-3 ${isWatchlist ? "sm:grid-cols-4" : "sm:grid-cols-5"}`}>
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-stone-950 dark:text-white">
                {picks.length}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Film
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-stone-950 dark:text-white">
                {movieCount}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Series
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-primary">
                {seriesCount}
              </p>
            </div>
            {!isWatchlist && (
              <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
                <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                  Best / Year
                </p>
                <p className="mt-0.5 font-mono text-xl font-bold text-amber-600 dark:text-amber-400">
                  {favoriteCount}
                </p>
              </div>
            )}
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Tayang
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400">
                {publishedCount}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreate}>
          <AdminSection
            step="01"
            title={addTitle}
            badge={tabLabel}
            description="Pilih tipe Film atau Series terlebih dahulu. Poster, judul, rating, tahun tayang, dan jumlah season akan diambil otomatis dari TMDB."
          >
            <div className="space-y-5">
              <AdminField
                id="media-type-movie"
                label="Tipe Tontonan"
                required
                helper="Penting: TMDB memisahkan ID Film (/movie/...) dan ID Series (/tv/...). Pastikan memilih tipe yang sesuai."
              >
                <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                  <button
                    id="media-type-movie"
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, mediaType: "movie" }))}
                    aria-pressed={!isFormSeries}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      !isFormSeries
                        ? "border-stone-950 bg-stone-950 text-white dark:border-white dark:bg-white dark:text-stone-950"
                        : "border-stone-300 bg-white text-stone-700 hover:border-stone-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    <Film className="size-4" aria-hidden="true" />
                    <span>Film (Movie)</span>
                  </button>
                  <button
                    id="media-type-tv"
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, mediaType: "tv" }))}
                    aria-pressed={isFormSeries}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      isFormSeries
                        ? "border-stone-950 bg-stone-950 text-white dark:border-white dark:bg-white dark:text-stone-950"
                        : "border-stone-300 bg-white text-stone-700 hover:border-stone-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    <Tv className="size-4" aria-hidden="true" />
                    <span>Series (TV)</span>
                  </button>
                </div>
              </AdminField>

              <div className={`grid grid-cols-1 gap-4 ${isWatchlist ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
                <AdminField
                  id="movie-tmdb-id"
                  label={isFormSeries ? "TMDB TV / Series ID" : "TMDB Movie ID"}
                  required
                  helper={
                    isFormSeries
                      ? "Buka themoviedb.org, pilih serial TV, lalu salin angka di URL. Contoh: themoviedb.org/tv/1396 -> isi 1396."
                      : "Buka themoviedb.org, pilih film, lalu salin angka di URL. Contoh: themoviedb.org/movie/299534 -> isi 299534."
                  }
                >
                  <input
                    id="movie-tmdb-id"
                    type="number"
                    min="1"
                    value={form.movieId}
                    onChange={(event) => setForm((prev) => ({ ...prev, movieId: event.target.value }))}
                    placeholder={isFormSeries ? "Contoh: 1396" : "Contoh: 299534"}
                    className={adminInputClass}
                    required
                  />
                </AdminField>

                <AdminField
                  id="movie-order"
                  label="Urutan Tampil"
                  optional
                  helper={`Angka lebih kecil tampil lebih awal. Kosongkan agar otomatis di urutan #${picks.length + 1}.`}
                >
                  <input
                    id="movie-order"
                    type="number"
                    min="1"
                    value={form.order}
                    onChange={(event) => setForm((prev) => ({ ...prev, order: event.target.value }))}
                    placeholder={`Otomatis (#${picks.length + 1})`}
                    className={adminInputClass}
                  />
                </AdminField>

                {!isWatchlist && (
                  <AdminField
                    id="movie-rating"
                    label="Rating Pribadi (0–10)"
                    optional
                    helper="Opsional. Kosongkan jika ingin memakai skor rata-rata otomatis dari TMDB."
                  >
                    <input
                      id="movie-rating"
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={form.myRating}
                      onChange={(event) => setForm((prev) => ({ ...prev, myRating: event.target.value }))}
                      placeholder="Contoh: 9.2"
                      className={adminInputClass}
                    />
                  </AdminField>
                )}
              </div>

              <AdminField
                id="movie-note"
                label="Catatan Singkat"
                optional
                helper={
                  isWatchlist
                    ? `Alasan singkat mengapa ${isFormSeries ? "series" : "film"} ini masuk daftar tontonan kamu.`
                    : `Kesan atau alasan singkat mengapa ${isFormSeries ? "series" : "film"} ini masuk rekomendasi kamu.`
                }
              >
                <textarea
                  id="movie-note"
                  value={form.note}
                  onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                  rows={2}
                  placeholder={
                    isWatchlist
                      ? isFormSeries
                        ? "Contoh: Penasaran dengan plot twist dan pengembangan karakternya."
                        : "Contoh: Penasaran dengan sinematografi dan alur sci-fi-nya."
                      : isFormSeries
                        ? "Contoh: Penulisan cerita sangat solid dari season 1 sampai tamat."
                        : "Contoh: Pacing rapi, visual memukau, dan ending yang sangat berkesan."
                  }
                  className={adminTextareaClass}
                />
              </AdminField>

              <div className={`grid grid-cols-1 gap-3 ${!isWatchlist ? "md:grid-cols-2" : ""}`}>
                {!isWatchlist && (
                  <AdminToggleCard
                    id="movie-best-of-year"
                    checked={form.isFavorite}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, isFavorite: event.target.checked }))
                    }
                    title="Jadikan Best of the Year"
                    description="Menampilkan judul ini sebagai kartu utama berukuran besar di tahun rilisnya pada halaman AFK."
                  />
                )}

                <AdminToggleCard
                  id="movie-publish-now"
                  checked={form.isPublished}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, isPublished: event.target.checked }))
                  }
                  title="Langsung tampilkan di halaman AFK"
                  description="Hilangkan centang jika ingin menyimpan judul ini sebagai arsip tersembunyi terlebih dahulu."
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-stone-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary disabled:opacity-60 dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="size-4" aria-hidden="true" />
                      <span>
                        {isWatchlist
                          ? `Tambah ${isFormSeries ? "Series" : "Film"} ke Watchlist`
                          : `Tambah ${isFormSeries ? "Series" : "Film"} Pilihan`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </AdminSection>
        </form>

        <AdminSection
          step="02"
          title={listTitle}
          description={
            isWatchlist
              ? "Ubah tipe, TMDB ID, urutan tampil, atau catatan langsung di baris tabel, lalu klik Simpan pada baris tersebut."
              : "Klik tombol bintang untuk langsung menandai Best of the Year. Perubahan tipe, TMDB ID, urutan, rating, atau catatan disimpan melalui tombol Simpan."
          }
        >
          {picks.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: `Semua (${picks.length})` },
                { key: "movie", label: `Film (${movieCount})` },
                { key: "tv", label: `Series (${seriesCount})` },
                ...(!isWatchlist ? [{ key: "favorite", label: `Best of the Year (${favoriteCount})` }] : []),
              ].map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setListFilter(filter.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    listFilter === filter.key
                      ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                      : "border border-stone-200 bg-stone-50 text-stone-600 hover:border-stone-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-stone-500 dark:text-slate-400">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              <span>Memuat daftar tontonan...</span>
            </div>
          ) : visiblePicks.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500 dark:text-slate-400">
              Belum ada judul di daftar ini. Tambahkan film atau series menggunakan formulir di bagian 01.
            </p>
          ) : (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="admin-mobile-table min-w-full text-sm">
                <thead className="border-y border-stone-200 bg-stone-50/80 dark:border-white/10 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Tipe
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      TMDB ID
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Urutan
                    </th>
                    {!isWatchlist && (
                      <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        Rating
                      </th>
                    )}
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Catatan
                    </th>
                    {!isWatchlist && (
                      <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        Best / Year
                      </th>
                    )}
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-white/10">
                  {visiblePicks.map((pick) => {
                    const rowType = normalizeMediaType(pick.mediaType);
                    return (
                      <tr key={pick.id} className="transition hover:bg-stone-50/50 dark:hover:bg-white/[0.02]">
                        <td data-label="Tipe" className="px-4 py-3.5 align-top">
                          <select
                            aria-label="Tipe tontonan"
                            value={rowType}
                            onChange={(event) => updateDraft(pick.id, "mediaType", event.target.value)}
                            className={`${adminInputClass} w-28`}
                          >
                            <option value="movie">Film</option>
                            <option value="tv">Series</option>
                          </select>
                        </td>
                        <td data-label="TMDB ID" className="px-4 py-3.5 align-top">
                          <div className="space-y-1.5">
                            <input
                              type="number"
                              min="1"
                              aria-label="TMDB ID"
                              value={pick.movieId}
                              onChange={(event) => updateDraft(pick.id, "movieId", event.target.value)}
                              className={`${adminInputClass} w-28 font-mono`}
                            />
                            {Number(pick.movieId) > 0 && (
                              <a
                                href={`https://www.themoviedb.org/${rowType}/${pick.movieId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                              >
                                <span>Cek di TMDB</span>
                                <ExternalLink className="size-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td data-label="Urutan" className="px-4 py-3.5 align-top">
                          <input
                            type="number"
                            min="1"
                            aria-label="Urutan tampil"
                            value={pick.order}
                            onChange={(event) => updateDraft(pick.id, "order", event.target.value)}
                            className={`${adminInputClass} w-20 font-mono`}
                          />
                        </td>
                        {!isWatchlist && (
                          <td data-label="Rating" className="px-4 py-3.5 align-top">
                            <input
                              type="number"
                              min="0"
                              max="10"
                              step="0.1"
                              aria-label="Rating pribadi"
                              placeholder="TMDB"
                              value={pick.myRating || ""}
                              onChange={(event) => updateDraft(pick.id, "myRating", event.target.value)}
                              className={`${adminInputClass} w-20 font-mono`}
                            />
                          </td>
                        )}
                        <td data-label="Catatan" className="min-w-[210px] px-4 py-3.5 align-top">
                          <textarea
                            value={pick.note || ""}
                            rows={2}
                            aria-label="Catatan tontonan"
                            placeholder="Tambahkan catatan singkat..."
                            onChange={(event) => updateDraft(pick.id, "note", event.target.value)}
                            className={adminTextareaClass}
                          />
                        </td>
                        {!isWatchlist && (
                          <td data-label="Best / Year" className="px-4 py-3.5 align-top">
                            <button
                              type="button"
                              onClick={() => handleToggleFavorite(pick)}
                              disabled={savingId === pick.id}
                              aria-pressed={Boolean(pick.isFavorite)}
                              className={`inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                                pick.isFavorite
                                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-300 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-700/70"
                                  : "bg-stone-100 text-stone-600 ring-1 ring-stone-200 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                              }`}
                            >
                              <Star
                                className={`size-3.5 ${pick.isFavorite ? "fill-current" : ""}`}
                                aria-hidden="true"
                              />
                              <span>{pick.isFavorite ? "Best" : "Biasa"}</span>
                            </button>
                          </td>
                        )}
                        <td data-label="Status" className="px-4 py-3.5 align-top">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(pick)}
                            disabled={savingId === pick.id}
                            className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold transition ${
                              pick.isPublished
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/70"
                                : "bg-stone-100 text-stone-600 ring-1 ring-stone-200 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                            }`}
                          >
                            {pick.isPublished ? "Tayang" : "Disembunyikan"}
                          </button>
                        </td>
                        <td data-label="Aksi" className="px-4 py-3.5 align-top">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleSave(pick)}
                              disabled={savingId === pick.id}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-stone-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary disabled:opacity-60 dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
                            >
                              <Save className="size-3.5" aria-hidden="true" />
                              <span>{savingId === pick.id ? "Menyimpan..." : "Simpan"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(pick.id)}
                              disabled={deletingId === pick.id}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-60 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              <span>{deletingId === pick.id ? "Menghapus..." : "Hapus"}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminSection>
      </div>
    </div>
  );
};

export default ManageMoviePicks;
