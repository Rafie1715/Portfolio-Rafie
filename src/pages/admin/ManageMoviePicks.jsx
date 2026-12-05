import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addDoc, collection, deleteDoc, doc, getDocs, updateDoc } from "firebase/firestore";
import {
  ArrowLeft,
  ExternalLink,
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

const defaultFormState = {
  movieId: "",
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

const ManageMoviePicks = () => {
  const { dbFirestore } = useFirebaseInit("dbFirestore");
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("picks");
  const [picks, setPicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [savingId, setSavingId] = useState("");
  const [form, setForm] = useState(defaultFormState);

  const isWatchlist = activeTab === "watchlist";
  const collectionName = isWatchlist ? "movieWatchlist" : "moviePicks";
  const tabLabel = isWatchlist ? "Want to Watch (Watchlist)" : "Sudah Ditonton (Rafie's Picks)";
  const addTitle = isWatchlist ? "Tambah ke Watchlist" : "Tambah Film Pilihan";
  const listTitle = isWatchlist ? "Daftar Watchlist Tersimpan" : "Daftar Film Pilihan Tersimpan";
  const itemLabel = isWatchlist ? "item watchlist" : "film pilihan";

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
          .map((item) => ({
            ...item,
            movieId: Number(item.movieId || 0),
            note: item.note || "",
            order: Number.isFinite(Number(item.order)) ? Number(item.order) : "",
            isPublished: item.isPublished !== false,
          }));

        setPicks(list);
        if (!silent) {
          showToast({
            type: "success",
            title: "Daftar diperbarui",
            message: `Data ${isWatchlist ? "watchlist" : "film pilihan"} terbaru berhasil dimuat.`,
            duration: 2200,
          });
        }
      } catch (error) {
        console.error(`Error fetching ${collectionName}:`, error);
        showToast({
          type: "error",
          title: "Gagal memuat data",
          message: `Tidak dapat mengambil data ${isWatchlist ? "watchlist" : "film pilihan"} dari Firestore.`,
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

  const resetForm = () => {
    setForm(defaultFormState);
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!dbFirestore || submitting) return;

    const movieId = Number.parseInt(form.movieId, 10);
    if (!Number.isFinite(movieId) || movieId <= 0) {
      showToast({
        type: "error",
        title: "TMDB Movie ID tidak valid",
        message: "Masukkan angka TMDB Movie ID yang valid (contoh: 299534).",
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

    try {
      setSubmitting(true);

      const payload = {
        movieId,
        note: form.note.trim(),
        order: orderValue ?? picks.length + 1,
        isPublished: form.isPublished,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(dbFirestore, collectionName), payload);

      setPicks((prev) =>
        [...prev, { ...payload, id: docRef.id }].sort(
          (a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order)
        )
      );
      resetForm();
      showToast({
        type: "success",
        title: isWatchlist ? "Watchlist ditambahkan" : "Film pilihan ditambahkan",
        message: isWatchlist
          ? "Film berhasil dimasukkan ke daftar Want to Watch."
          : "Film berhasil dimasukkan ke daftar Rafie's Picks.",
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

    if (!Number.isFinite(movieId) || movieId <= 0) {
      showToast({
        type: "error",
        title: "TMDB Movie ID tidak valid",
        message: "Masukkan angka TMDB Movie ID yang valid.",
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

    try {
      setSavingId(pick.id);
      await updateDoc(doc(dbFirestore, collectionName, pick.id), {
        movieId,
        note: String(pick.note || "").trim(),
        order: orderValue,
        isPublished: pick.isPublished !== false,
        updatedAt: new Date(),
      });

      setPicks((prev) =>
        [...prev]
          .map((item) =>
            item.id === pick.id
              ? { ...item, movieId, note: String(pick.note || "").trim(), order: orderValue }
              : item
          )
          .sort((a, b) => normalizeOrder(a?.order) - normalizeOrder(b?.order))
      );

      showToast({
        type: "success",
        title: "Perubahan disimpan",
        message: `${isWatchlist ? "Item watchlist" : "Film pilihan"} berhasil diperbarui.`,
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
        title: nextState ? "Film ditampilkan" : "Film disembunyikan",
        message: nextState
          ? "Film kini tampil di halaman AFK."
          : "Film disembunyikan dari halaman AFK.",
      });
    } catch (error) {
      console.error(`Error toggling ${itemLabel} publish state:`, error);
      showToast({
        type: "error",
        title: "Gagal mengubah status",
        message: "Tidak dapat mengubah status tayang film.",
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
        title: "Film dihapus",
        message: `${isWatchlist ? "Item watchlist" : "Film pilihan"} berhasil dihapus.`,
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
      <div className="mx-auto max-w-5xl space-y-6">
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
                Admin · Daftar Film AFK
              </p>
              <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
                Kelola Daftar Film
              </h1>
              <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                Atur film yang tampil di halaman AFK menggunakan TMDB Movie ID, catatan pribadi, dan urutan tampil.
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

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-darkLight">
            <button
              type="button"
              onClick={() => setActiveTab("picks")}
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
              onClick={() => setActiveTab("watchlist")}
              className={`min-h-10 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                isWatchlist
                  ? "bg-stone-950 text-white dark:bg-white dark:text-stone-950"
                  : "text-stone-600 hover:text-stone-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Ingin Ditonton (Watchlist)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Total Film
              </p>
              <p className="mt-0.5 font-mono text-xl font-bold text-stone-950 dark:text-white">
                {picks.length}
              </p>
            </div>
            <div className="rounded-xl border border-stone-200/90 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-darkLight">
              <p className="font-mono text-[11px] uppercase tracking-wider text-stone-500 dark:text-slate-400">
                Ditampilkan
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
            description="Poster, judul, tahun rilis, dan rating akan diambil otomatis dari TMDB berdasarkan angka ID yang dimasukkan."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="movie-tmdb-id"
                  label="TMDB Movie ID"
                  required
                  helper="Buka themoviedb.org, pilih film, lalu salin angka di URL. Contoh: themoviedb.org/movie/299534-avengers-endgame -> isi 299534."
                >
                  <input
                    id="movie-tmdb-id"
                    type="number"
                    min="1"
                    value={form.movieId}
                    onChange={(event) => setForm((prev) => ({ ...prev, movieId: event.target.value }))}
                    placeholder="Contoh: 299534"
                    className={adminInputClass}
                    required
                  />
                </AdminField>

                <AdminField
                  id="movie-order"
                  label="Urutan Tampil"
                  optional
                  helper={`Angka lebih kecil tampil lebih awal. Kosongkan agar otomatis ditempatkan di urutan #${picks.length + 1}.`}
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
              </div>

              <AdminField
                id="movie-note"
                label="Catatan Singkat"
                optional
                helper={
                  isWatchlist
                    ? "Alasan singkat mengapa film ini masuk daftar tontonan kamu."
                    : "Kesan atau alasan singkat mengapa film ini masuk rekomendasi kamu."
                }
              >
                <textarea
                  id="movie-note"
                  value={form.note}
                  onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
                  rows={2}
                  placeholder={
                    isWatchlist
                      ? "Contoh: Penasaran dengan sinematografi dan alur sci-fi-nya."
                      : "Contoh: Pacing rapi, visual memukau, dan ending yang sangat berkesan."
                  }
                  className={adminTextareaClass}
                />
              </AdminField>

              <AdminToggleCard
                id="movie-publish-now"
                checked={form.isPublished}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, isPublished: event.target.checked }))
                }
                title="Langsung tampilkan di halaman AFK"
                description="Hilangkan centang jika ingin menyimpan film ini sebagai arsip tersembunyi terlebih dahulu."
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
                      <span>{isWatchlist ? "Tambah ke Watchlist" : "Tambah Film Pilihan"}</span>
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
          description="Ubah TMDB ID, urutan tampil, atau catatan langsung di baris tabel, lalu klik Simpan pada baris tersebut."
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-stone-500 dark:text-slate-400">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              <span>Memuat daftar film...</span>
            </div>
          ) : picks.length === 0 ? (
            <p className="py-10 text-center text-sm text-stone-500 dark:text-slate-400">
              Belum ada film di daftar ini. Tambahkan film pertama menggunakan formulir di bagian 01.
            </p>
          ) : (
            <div className="-mx-5 overflow-x-auto sm:-mx-6">
              <table className="admin-mobile-table min-w-full text-sm">
                <thead className="border-y border-stone-200 bg-stone-50/80 dark:border-white/10 dark:bg-slate-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      TMDB ID
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Urutan
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Catatan
                    </th>
                    <th className="px-4 py-3 text-left font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-white/10">
                  {picks.map((pick) => (
                    <tr key={pick.id} className="transition hover:bg-stone-50/50 dark:hover:bg-white/[0.02]">
                      <td data-label="TMDB ID" className="px-4 py-3.5 align-top">
                        <div className="space-y-1.5">
                          <input
                            type="number"
                            min="1"
                            aria-label="TMDB Movie ID"
                            value={pick.movieId}
                            onChange={(event) => updateDraft(pick.id, "movieId", event.target.value)}
                            className={`${adminInputClass} w-28 font-mono`}
                          />
                          {Number(pick.movieId) > 0 && (
                            <a
                              href={`https://www.themoviedb.org/movie/${pick.movieId}`}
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
                      <td data-label="Catatan" className="min-w-[260px] px-4 py-3.5 align-top">
                        <textarea
                          value={pick.note || ""}
                          rows={2}
                          aria-label="Catatan film"
                          placeholder="Tambahkan catatan singkat..."
                          onChange={(event) => updateDraft(pick.id, "note", event.target.value)}
                          className={adminTextareaClass}
                        />
                      </td>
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
                  ))}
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
