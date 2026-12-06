import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  LoaderCircle,
  Plus,
  RefreshCw,
  Save,
  Trash2,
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
import { extractRawgKey, normalizeGameStatus } from "../../utils/gameApi";

const STATUS_OPTIONS = [
  { key: "playing", label: "Sedang Dimainkan", shortLabel: "Playing", icon: Gamepad2 },
  { key: "played", label: "Tamat / Pernah Main", shortLabel: "Played", icon: CheckCircle2 },
  { key: "wishlist", label: "Ingin Dimainkan", shortLabel: "Wishlist", icon: Bookmark },
];

const defaultFormState = {
  rawgInput: "",
  status: "playing",
  platform: "",
  myRating: "",
  note: "",
  order: "",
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

const parseOptionalRating = (value) => {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 10) return Number.NaN;
  return Math.round(parsed * 10) / 10;
};

const ManageGamePicks = () => {
  const { dbFirestore } = useFirebaseInit("dbFirestore");
  const { showToast } = useToast();

  const [listFilter, setListFilter] = useState("all");
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [savingId, setSavingId] = useState("");
  const [form, setForm] = useState(defaultFormState);

  const parsedFormSlug = useMemo(() => extractRawgKey(form.rawgInput), [form.rawgInput]);

  const fetchGames = useCallback(
    async ({ silent = false } = {}) => {
      if (!dbFirestore) return;

      try {
        setLoading(true);
        const snapshot = await getDocs(collection(dbFirestore, "gamePicks"));
        const list = snapshot.docs
          .map((entry) => ({ id: entry.id, ...entry.data() }))
          .sort((a, b) => {
            const orderDiff = normalizeOrder(a?.order) - normalizeOrder(b?.order);
            if (orderDiff !== 0) return orderDiff;

            const left = a?.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
            const right = b?.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
            return right - left;
          })
          .map((item) => ({
            ...item,
            rawgSlug: extractRawgKey(item.rawgSlug ?? item.slug ?? ""),
            status: normalizeGameStatus(item.status),
            platform: String(item.platform || ""),
            myRating: Number.isFinite(Number(item.myRating)) && item.myRating !== null && item.myRating !== "" ? String(item.myRating) : "",
            note: String(item.note || ""),
            order: Number.isFinite(Number(item.order)) ? Number(item.order) : "",
            isPublished: item.isPublished !== false,
          }));

        setGames(list);
        if (!silent) {
          showToast({
            type: "success",
            title: "Daftar game diperbarui",
            message: "Data daftar game terbaru berhasil dimuat.",
            duration: 2200,
          });
        }
      } catch (error) {
        console.error("Error fetching gamePicks:", error);
        showToast({
          type: "error",
          title: "Gagal memuat daftar game",
          message: "Pastikan Firestore rules untuk koleksi gamePicks sudah aktif.",
        });
      } finally {
        setLoading(false);
      }
    },
    [dbFirestore, showToast]
  );

  useEffect(() => {
    fetchGames({ silent: true });
  }, [fetchGames]);

  const stats = useMemo(() => {
    const playing = games.filter((item) => item.status === "playing").length;
    const played = games.filter((item) => item.status === "played").length;
    const wishlist = games.filter((item) => item.status === "wishlist").length;
    const published = games.filter((item) => item.isPublished !== false).length;
    return { total: games.length, playing, played, wishlist, published };
  }, [games]);

  const visibleGames = useMemo(
    () => (listFilter === "all" ? games : games.filter((item) => item.status === listFilter)),
    [games, listFilter]
  );

  const resetForm = () => {
    setForm((prev) => ({
      ...defaultFormState,
      status: prev.status,
    }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!dbFirestore || submitting) return;

    const rawgSlug = extractRawgKey(form.rawgInput);
    if (!rawgSlug) {
      showToast({
        type: "error",
        title: "Slug / ID RAWG tidak valid",
        message: "Tempel URL rawg.io/games/... atau masukkan slug/ID game (contoh: elden-ring).",
      });
      return;
    }

    const ratingValue = parseOptionalRating(form.myRating);
    if (Number.isNaN(ratingValue)) {
      showToast({
        type: "error",
        title: "Rating tidak valid",
        message: "Rating pribadi harus antara 1 sampai 10 (contoh: 9.5) atau dikosongkan.",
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

    const status = normalizeGameStatus(form.status);

    try {
      setSubmitting(true);

      const payload = {
        rawgSlug,
        status,
        platform: form.platform.trim(),
        myRating: ratingValue,
        note: form.note.trim(),
        order: orderValue ?? games.length + 1,
        isPublished: form.isPublished,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(dbFirestore, "gamePicks"), payload);

      setGames((prev) =>
        [
          ...prev,
          {
            ...payload,
            id: docRef.id,
            myRating: ratingValue === null ? "" : String(ratingValue),
          },
        ].sort((a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order))
      );

      resetForm();
      showToast({
        type: "success",
        title: "Game ditambahkan",
        message: `Game "${rawgSlug}" berhasil masuk ke daftar AFK.`,
      });
    } catch (error) {
      console.error("Error adding game:", error);
      showToast({
        type: "error",
        title: "Gagal menambahkan game",
        message: "Periksa koneksi atau pastikan Firestore rules untuk gamePicks sudah di-deploy.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSave = async (game) => {
    if (!dbFirestore || savingId) return;

    const rawgSlug = extractRawgKey(game.rawgSlug);
    const orderValue = Number.parseInt(String(game.order), 10);
    const ratingValue = parseOptionalRating(game.myRating);
    const status = normalizeGameStatus(game.status);

    if (!rawgSlug) {
      showToast({
        type: "error",
        title: "Slug / ID RAWG tidak valid",
        message: "Masukkan slug atau ID game yang valid dari rawg.io.",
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

    if (Number.isNaN(ratingValue)) {
      showToast({
        type: "error",
        title: "Rating tidak valid",
        message: "Rating pribadi harus antara 1 sampai 10 atau dikosongkan.",
      });
      return;
    }

    try {
      setSavingId(game.id);
      await updateDoc(doc(dbFirestore, "gamePicks", game.id), {
        rawgSlug,
        status,
        platform: String(game.platform || "").trim(),
        myRating: ratingValue,
        note: String(game.note || "").trim(),
        order: orderValue,
        isPublished: game.isPublished !== false,
        updatedAt: new Date(),
      });

      setGames((prev) =>
        [...prev]
          .map((item) =>
            item.id === game.id
              ? {
                  ...item,
                  rawgSlug,
                  status,
                  platform: String(game.platform || "").trim(),
                  myRating: ratingValue === null ? "" : String(ratingValue),
                  note: String(game.note || "").trim(),
                  order: orderValue,
                }
              : item
          )
          .sort((a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order))
      );

      showToast({
        type: "success",
        title: "Perubahan disimpan",
        message: `Data game "${rawgSlug}" berhasil diperbarui.`,
      });
    } catch (error) {
      console.error("Error updating game:", error);
      showToast({
        type: "error",
        title: "Gagal menyimpan",
        message: "Tidak dapat memperbarui data game.",
      });
    } finally {
      setSavingId("");
    }
  };

  const handleTogglePublish = async (game) => {
    if (!dbFirestore || savingId) return;

    const nextState = game.isPublished === false;
    try {
      setSavingId(game.id);
      await updateDoc(doc(dbFirestore, "gamePicks", game.id), {
        isPublished: nextState,
        updatedAt: new Date(),
      });
      setGames((prev) =>
        prev.map((item) => (item.id === game.id ? { ...item, isPublished: nextState } : item))
      );
      showToast({
        type: "success",
        title: nextState ? "Game ditampilkan" : "Game disembunyikan",
        message: nextState
          ? "Game kini tampil di halaman AFK."
          : "Game disembunyikan dari halaman AFK.",
      });
    } catch (error) {
      console.error("Error toggling game publish state:", error);
      showToast({
        type: "error",
        title: "Gagal mengubah status",
        message: "Tidak dapat mengubah status tayang game.",
      });
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (id) => {
    if (!dbFirestore || deletingId) return;
    if (!window.confirm("Hapus game ini dari daftar AFK?")) return;

    try {
      setDeletingId(id);
      await deleteDoc(doc(dbFirestore, "gamePicks", id));
      setGames((prev) => prev.filter((item) => item.id !== id));
      showToast({
        type: "success",
        title: "Game dihapus",
        message: "Game berhasil dihapus dari daftar.",
      });
    } catch (error) {
      console.error("Error deleting game:", error);
      showToast({
        type: "error",
        title: "Gagal menghapus",
        message: "Tidak dapat menghapus game.",
      });
    } finally {
      setDeletingId("");
    }
  };

  const updateDraft = (id, key, value) => {
    setGames((prev) => prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)));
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
                Admin · Daftar Game AFK (RAWG)
              </p>
              <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
                Kelola Daftar Game
              </h1>
              <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                Atur game yang sedang dimainkan, sudah tamat, atau masuk wishlist di halaman AFK menggunakan slug/ID dari RAWG.io.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
            <Link
              to="/afk"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-200 dark:hover:border-white/30"
            >
              <span>Lihat Halaman AFK</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => fetchGames()}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-200 dark:hover:border-white/30"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: "Total", value: stats.total, tone: "text-stone-950 dark:text-white" },
            { label: "Sedang Main", value: stats.playing, tone: "text-primary" },
            { label: "Pernah Main", value: stats.played, tone: "text-stone-950 dark:text-white" },
            { label: "Wishlist", value: stats.wishlist, tone: "text-amber-600 dark:text-amber-400" },
            { label: "Tayang", value: stats.published, tone: "text-emerald-700 dark:text-emerald-400" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight"
            >
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-0.5 font-mono text-xl font-bold ${stat.tone}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={handleCreate}>
          <AdminSection
            step="01"
            title="Tambah Game Baru"
            badge="RAWG.io"
            description="Cover HD, tahun rilis, genre, platform, dan rating Metacritic akan diambil otomatis dari RAWG berdasarkan slug atau ID game."
          >
            <div className="space-y-5">
              <AdminField
                id="game-status-playing"
                label="Status Game"
                required
                helper="Menentukan tab tempat game ini muncul pada bagian Game Log di halaman AFK."
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {STATUS_OPTIONS.map((option) => {
                    const StatusIcon = option.icon;
                    const active = form.status === option.key;
                    return (
                      <button
                        key={option.key}
                        id={`game-status-${option.key}`}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, status: option.key }))}
                        aria-pressed={active}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-stone-950 bg-stone-950 text-white dark:border-white dark:bg-white dark:text-stone-950"
                            : "border-stone-300 bg-white text-stone-700 hover:border-stone-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        }`}
                      >
                        <StatusIcon className="size-4" aria-hidden="true" />
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="game-rawg-slug"
                  label="URL / Slug / ID RAWG"
                  required
                  helper="Buka rawg.io, cari gamenya, lalu tempel langsung URL-nya (misal https://rawg.io/games/elden-ring) atau cukup ketik slug-nya (elden-ring)."
                >
                  <input
                    id="game-rawg-slug"
                    type="text"
                    value={form.rawgInput}
                    onChange={(event) => setForm((prev) => ({ ...prev, rawgInput: event.target.value }))}
                    placeholder="Contoh: elden-ring atau https://rawg.io/games/elden-ring"
                    className={adminInputClass}
                    required
                  />
                  {form.rawgInput.trim() && (
                    <p className={`mt-1.5 font-mono text-[11px] ${parsedFormSlug ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                      {parsedFormSlug ? `Slug terbaca: ${parsedFormSlug}` : "Format slug/URL belum valid (gunakan huruf, angka, dan tanda hubung)."}
                    </p>
                  )}
                </AdminField>

                <AdminField
                  id="game-platform"
                  label="Platform yang Dipakai"
                  optional
                  helper="Kosongkan untuk menampilkan daftar platform bawaan dari RAWG."
                >
                  <input
                    id="game-platform"
                    type="text"
                    value={form.platform}
                    onChange={(event) => setForm((prev) => ({ ...prev, platform: event.target.value }))}
                    placeholder="Contoh: PC (Steam), PS5, atau Android"
                    className={adminInputClass}
                  />
                </AdminField>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="game-rating"
                  label="Rating Pribadi (1–10)"
                  optional
                  helper="Kosongkan jika ingin memakai rating bawaan dari RAWG / Metacritic."
                >
                  <input
                    id="game-rating"
                    type="number"
                    min="1"
                    max="10"
                    step="0.1"
                    value={form.myRating}
                    onChange={(event) => setForm((prev) => ({ ...prev, myRating: event.target.value }))}
                    placeholder="Contoh: 9.2"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="game-order"
                  label="Urutan Tampil"
                  optional
                  helper={`Angka lebih kecil tampil lebih awal. Kosongkan agar otomatis ditempatkan di urutan #${games.length + 1}.`}
                >
                  <input
                    id="game-order"
                    type="number"
                    min="1"
                    value={form.order}
                    onChange={(event) => setForm((prev) => ({ ...prev, order: event.target.value }))}
                    placeholder={`Otomatis (#${games.length + 1})`}
                    className={adminInputClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="game-note"
                label="Catatan Singkat"
                optional
                helper="Kesan singkat tentang gameplay, cerita, atau alasan kenapa game ini seru."
              >
                <textarea
                  id="game-note"
                  value={form.note}
                  onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                  rows={2}
                  placeholder="Contoh: Combat responsif, eksplorasi dunianya bikin lupa waktu."
                  className={adminTextareaClass}
                />
              </AdminField>

              <AdminToggleCard
                id="game-publish-now"
                checked={form.isPublished}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, isPublished: event.target.checked }))
                }
                title="Langsung tampilkan di halaman AFK"
                description="Hilangkan centang jika ingin menyimpan game ini sebagai arsip tersembunyi terlebih dahulu."
              />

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
                      <span>Tambah Game</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </AdminSection>
        </form>

        <AdminSection
          step="02"
          title="Daftar Game Tersimpan"
          description="Ubah status, slug RAWG, platform, rating, urutan, atau catatan langsung di baris tabel, lalu klik Simpan."
        >
          {games.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: `Semua (${stats.total})` },
                { key: "playing", label: `Sedang Dimainkan (${stats.playing})` },
                { key: "played", label: `Pernah Main (${stats.played})` },
                { key: "wishlist", label: `Wishlist (${stats.wishlist})` },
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
              <span>Memuat daftar game...</span>
            </div>
          ) : visibleGames.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500 dark:text-slate-400">
              Belum ada game di daftar ini. Tambahkan game pertama menggunakan formulir di bagian 01.
            </p>
          ) : (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="admin-mobile-table min-w-full text-sm">
                <thead className="border-y border-stone-200 bg-stone-50/80 dark:border-white/10 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      RAWG Slug / ID
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Platform & Skor
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Urutan
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Catatan
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Tayang
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-white/10">
                  {visibleGames.map((game) => {
                    const validSlug = extractRawgKey(game.rawgSlug);
                    return (
                      <tr key={game.id} className="transition hover:bg-stone-50/50 dark:hover:bg-white/[0.02]">
                        <td data-label="Status" className="px-4 py-3.5 align-top">
                          <select
                            aria-label="Status game"
                            value={normalizeGameStatus(game.status)}
                            onChange={(event) => updateDraft(game.id, "status", event.target.value)}
                            className={`${adminInputClass} w-40`}
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <option key={option.key} value={option.key}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td data-label="RAWG Slug / ID" className="px-4 py-3.5 align-top">
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              aria-label="RAWG slug atau ID"
                              value={game.rawgSlug}
                              onChange={(event) => updateDraft(game.id, "rawgSlug", event.target.value)}
                              className={`${adminInputClass} w-44 font-mono text-xs`}
                            />
                            {validSlug && (
                              <a
                                href={`https://rawg.io/games/${validSlug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                              >
                                <span>Cek di RAWG</span>
                                <ExternalLink className="size-3" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td data-label="Platform & Skor" className="px-4 py-3.5 align-top">
                          <div className="space-y-2">
                            <input
                              type="text"
                              aria-label="Platform"
                              value={game.platform}
                              placeholder="PC / PS5 / Mobile"
                              onChange={(event) => updateDraft(game.id, "platform", event.target.value)}
                              className={`${adminInputClass} w-36`}
                            />
                            <input
                              type="number"
                              min="1"
                              max="10"
                              step="0.1"
                              aria-label="Rating pribadi"
                              value={game.myRating}
                              placeholder="Skor 1-10"
                              onChange={(event) => updateDraft(game.id, "myRating", event.target.value)}
                              className={`${adminInputClass} w-36 font-mono`}
                            />
                          </div>
                        </td>
                        <td data-label="Urutan" className="px-4 py-3.5 align-top">
                          <input
                            type="number"
                            min="1"
                            aria-label="Urutan tampil"
                            value={game.order}
                            onChange={(event) => updateDraft(game.id, "order", event.target.value)}
                            className={`${adminInputClass} w-20 font-mono`}
                          />
                        </td>
                        <td data-label="Catatan" className="min-w-[220px] px-4 py-3.5 align-top">
                          <textarea
                            value={game.note}
                            rows={2}
                            aria-label="Catatan game"
                            placeholder="Tambahkan catatan singkat..."
                            onChange={(event) => updateDraft(game.id, "note", event.target.value)}
                            className={adminTextareaClass}
                          />
                        </td>
                        <td data-label="Tayang" className="px-4 py-3.5 align-top">
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(game)}
                            disabled={savingId === game.id}
                            className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-xs font-semibold transition ${
                              game.isPublished
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800/70"
                                : "bg-stone-100 text-stone-600 ring-1 ring-stone-200 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                            }`}
                          >
                            {game.isPublished ? "Tayang" : "Disembunyikan"}
                          </button>
                        </td>
                        <td data-label="Aksi" className="px-4 py-3.5 align-top">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleSave(game)}
                              disabled={savingId === game.id}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-stone-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary disabled:opacity-60 dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
                            >
                              <Save className="size-3.5" aria-hidden="true" />
                              <span>{savingId === game.id ? "Menyimpan..." : "Simpan"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(game.id)}
                              disabled={deletingId === game.id}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-60 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              <span>{deletingId === game.id ? "Menghapus..." : "Hapus"}</span>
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

export default ManageGamePicks;
