import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, getDocs } from "firebase/firestore";
import { ArrowLeft, CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";
import {
  AdminField,
  AdminSection,
  AdminToggleCard,
  AdminUploadDropzone,
  adminInputClass,
} from "../../components/admin/AdminFormPrimitives";
import { uploadImage } from "../../utils/uploadImage";
import { useFirebaseInit } from "../../hooks/useFirebaseInit";
import { useToast } from "../../hooks/useToast";
import { createCertification } from "../../utils/certificationAdminApi";

const AddCertification = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { dbFirestore, auth } = useFirebaseInit("all");

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [autoOrder, setAutoOrder] = useState(1);
  const [translatingFields, setTranslatingFields] = useState({});
  const debounceTimers = useRef({});

  const [formData, setFormData] = useState({
    title: "",
    issuer: "",
    category: "",
    date: "",
    link: "",
    alt: "",
    badge: "🏆",
    color: "from-blue-500 to-blue-600",
    isPublished: true,
    imageFile: null,
  });

  const [localizedFormData, setLocalizedFormData] = useState({
    title: "",
    issuer: "",
    category: "",
    alt: "",
  });

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const autoTranslate = async (fieldName, englishText) => {
    if (!englishText.trim()) {
      setLocalizedFormData((prev) => ({ ...prev, [fieldName]: "" }));
      return;
    }

    if (debounceTimers.current[fieldName]) {
      clearTimeout(debounceTimers.current[fieldName]);
    }

    setTranslatingFields((prev) => ({ ...prev, [fieldName]: true }));

    debounceTimers.current[fieldName] = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishText)}&langpair=en|id`
        );
        const result = await response.json();

        if (result.responseStatus === 200) {
          const translatedText = result.responseData.translatedText;
          setLocalizedFormData((prev) => ({ ...prev, [fieldName]: translatedText }));
        }
      } catch (err) {
        console.error("Translation error:", err);
      } finally {
        setTranslatingFields((prev) => ({ ...prev, [fieldName]: false }));
      }
    }, 800);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");

    if (["title", "issuer", "category", "alt"].includes(name)) {
      autoTranslate(name, value);
    }
  };

  const handleLocalizedInputChange = (e) => {
    const { name, value } = e.target;
    setLocalizedFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran gambar maksimal 5MB.");
      return;
    }

    setFormData((prev) => ({ ...prev, imageFile: file }));
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setError("");
  };

  const isValidHttpUrl = (value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const fetchLastOrder = async () => {
      if (!dbFirestore) return;
      try {
        const snapshot = await getDocs(collection(dbFirestore, "certifications"));
        const maxOrder = snapshot.docs.reduce((maxValue, entry) => {
          const currentOrder = entry.data()?.order;
          if (typeof currentOrder === "number") return Math.max(maxValue, currentOrder);
          if (typeof currentOrder === "string") {
            const parsed = Number(currentOrder);
            if (!Number.isNaN(parsed)) return Math.max(maxValue, parsed);
          }
          return maxValue;
        }, 0);

        setAutoOrder(maxOrder + 1);
      } catch (err) {
        console.error("Failed to resolve auto order:", err);
        setAutoOrder(1);
      }
    };

    fetchLastOrder();
  }, [dbFirestore]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!dbFirestore) {
      setError("Firebase belum siap. Silakan coba lagi.");
      return;
    }

    if (!formData.title.trim()) {
      setError("Judul sertifikat wajib diisi.");
      return;
    }

    if (!formData.issuer.trim()) {
      setError("Nama lembaga penerbit (Issuer) wajib diisi.");
      return;
    }

    if (!formData.imageFile) {
      setError("Gambar sertifikat wajib diunggah.");
      return;
    }

    if (!isValidHttpUrl(formData.link.trim())) {
      setError("Link verifikasi harus berupa URL valid (awalan http:// atau https://).");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const imageUrl = await uploadImage({ file: formData.imageFile, onProgress: setUploadProgress });

      const payload = {
        title: {
          en: formData.title.trim(),
          id: localizedFormData.title.trim() || formData.title.trim(),
        },
        issuer: {
          en: formData.issuer.trim(),
          id: localizedFormData.issuer.trim() || formData.issuer.trim(),
        },
        category: {
          en: formData.category.trim(),
          id: localizedFormData.category.trim() || formData.category.trim(),
        },
        alt: {
          en: formData.alt.trim() || formData.title.trim(),
          id: localizedFormData.alt.trim() || localizedFormData.title.trim() || formData.alt.trim() || formData.title.trim(),
        },
        date: formData.date.trim() || "",
        link: formData.link.trim() || "",
        badge: formData.badge.trim() || "🏆",
        color: formData.color || "from-blue-500 to-blue-600",
        order: autoOrder,
        isPublished: Boolean(formData.isPublished),
        img: imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await createCertification({ auth, payload });

      setSuccess("Sertifikat berhasil disimpan!");
      showToast({
        type: "success",
        title: "Sertifikat ditambahkan",
        message: "Sertifikat baru berhasil masuk ke CMS.",
      });

      setTimeout(() => navigate("/admin/certifications"), 1200);
    } catch (err) {
      if (err?.code === "permission-denied") {
        setError("Gagal menyimpan: akses Firestore ditolak (permission-denied). Pastikan akun admin memiliki izin.");
        showToast({ type: "error", title: "Gagal menyimpan", message: "Akses tulis Firestore ditolak." });
      } else if (err?.code === "unauthenticated") {
        setError("Sesi login telah berakhir. Silakan login kembali.");
        showToast({ type: "error", title: "Sesi berakhir", message: "Silakan login kembali sebelum menyimpan." });
      } else {
        setError(`Gagal menyimpan sertifikat: ${err?.message || String(err)}`);
        showToast({ type: "error", title: "Gagal menyimpan", message: err?.message || String(err) });
      }
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  useEffect(() => {
    const timers = debounceTimers.current;
    return () => {
      Object.values(timers).forEach((timerId) => clearTimeout(timerId));
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-start gap-3.5">
          <Link
            to="/admin/certifications"
            aria-label="Kembali ke daftar sertifikasi"
            className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-300 dark:hover:border-white/30"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
              Admin · Sertifikasi
            </p>
            <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
              Tambah Sertifikat Baru
            </h1>
            <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
              Cukup isi bagian 01 dan unggah gambar sertifikat di bagian 02. Bagian terjemahan dan tampilan tambahan bersifat opsional.
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800/80 dark:bg-red-950/40 dark:text-red-300">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <AdminSection
            step="01"
            title="Informasi Sertifikat (Bahasa Inggris)"
            description="Detail utama sertifikat yang tampil pada kartu sertifikasi di halaman About."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="cert-title-en"
                  label="Judul Sertifikat"
                  required
                  helper="Nama resmi program, kursus, atau sertifikasi."
                >
                  <input
                    id="cert-title-en"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Contoh: Google AI Professional Certificate"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="cert-issuer-en"
                  label="Lembaga Penerbit (Issuer)"
                  required
                  helper="Institusi atau platform yang menerbitkan sertifikat."
                >
                  <input
                    id="cert-issuer-en"
                    type="text"
                    name="issuer"
                    value={formData.issuer}
                    onChange={handleInputChange}
                    placeholder="Contoh: Google, Dicoding Indonesia, BNSP"
                    className={adminInputClass}
                  />
                </AdminField>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="cert-category-en"
                  label="Kategori"
                  optional
                  helper="Label topik singkat di atas judul sertifikat."
                >
                  <input
                    id="cert-category-en"
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="Contoh: Android, Web, AI/ML, Cloud"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="cert-date"
                  label="Bulan / Tahun Terbit"
                  optional
                  helper="Bisa diisi tahun saja atau bulan dan tahun."
                >
                  <input
                    id="cert-date"
                    type="text"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    placeholder="Contoh: November 2026 atau 2026"
                    className={adminInputClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="cert-link"
                label="Link Verifikasi Kredensial"
                optional
                helper="URL resmi untuk mengecek keaslian sertifikat (Dicoding, Coursera, Credly). Kosongkan jika tidak ada."
              >
                <input
                  id="cert-link"
                  type="url"
                  name="link"
                  value={formData.link}
                  onChange={handleInputChange}
                  placeholder="https://www.dicoding.com/certificates/..."
                  className={adminInputClass}
                />
              </AdminField>
            </div>
          </AdminSection>

          <AdminSection
            step="02"
            title="Gambar Sertifikat & Publikasi"
            description="Unggah foto atau tangkapan layar sertifikat untuk pratinjau kartu dan modal zoom."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
              <AdminField
                id="cert-thumbnail"
                label="Foto / Gambar Sertifikat"
                required
                helper="Disarankan format WebP/JPG/PNG landscape agar tulisan sertifikat terbaca jelas."
              >
                <AdminUploadDropzone
                  id="cert-thumbnail"
                  previewUrl={imagePreview}
                  onChange={handleImageChange}
                  emptyTitle="Klik untuk unggah gambar sertifikat"
                />
              </AdminField>

              <div className="space-y-4 md:pt-7">
                <AdminToggleCard
                  id="cert-publish"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))}
                  title="Langsung tampilkan di halaman publik"
                  description="Jika tidak dicentang, sertifikat disimpan sebagai Draft dan tidak tampil di halaman About."
                />

                <div className="rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/50">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                    Urutan Tampil (Otomatis)
                  </p>
                  <p className="mt-1 text-sm font-bold text-stone-900 dark:text-white">
                    Urutan ke-{autoOrder}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
                    Urutan dapat diubah nanti dengan drag-and-drop di halaman Certification Manager.
                  </p>
                </div>
              </div>
            </div>
          </AdminSection>

          <AdminSection
            step="03"
            title="Versi Bahasa Indonesia (Terjemahan Otomatis)"
            badge="Opsional"
            collapsible
            defaultOpen={false}
            description="Terisi otomatis dari kolom Bahasa Inggris. Buka bagian ini jika ingin menyesuaikan teks Bahasa Indonesia secara manual."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AdminField
                id="cert-title-id"
                label="Judul Sertifikat (ID)"
                optional
                translating={Boolean(translatingFields.title)}
              >
                <input
                  id="cert-title-id"
                  type="text"
                  name="title"
                  value={localizedFormData.title}
                  onChange={handleLocalizedInputChange}
                  placeholder="Otomatis mengikuti judul EN jika kosong"
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="cert-issuer-id"
                label="Lembaga Penerbit (ID)"
                optional
                translating={Boolean(translatingFields.issuer)}
              >
                <input
                  id="cert-issuer-id"
                  type="text"
                  name="issuer"
                  value={localizedFormData.issuer}
                  onChange={handleLocalizedInputChange}
                  placeholder="Otomatis mengikuti penerbit EN jika kosong"
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="cert-category-id"
                label="Kategori (ID)"
                optional
                translating={Boolean(translatingFields.category)}
              >
                <input
                  id="cert-category-id"
                  type="text"
                  name="category"
                  value={localizedFormData.category}
                  onChange={handleLocalizedInputChange}
                  placeholder="Contoh: Android, Pengembangan Web"
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="cert-alt-id"
                label="Deskripsi Gambar / Alt Text (ID)"
                optional
                translating={Boolean(translatingFields.alt)}
                helper="Otomatis memakai judul sertifikat jika dikosongkan."
              >
                <input
                  id="cert-alt-id"
                  type="text"
                  name="alt"
                  value={localizedFormData.alt}
                  onChange={handleLocalizedInputChange}
                  placeholder="Contoh: Sertifikat Google AI Professional"
                  className={adminInputClass}
                />
              </AdminField>
            </div>
          </AdminSection>

          <AdminSection
            step="04"
            title="Pengaturan Tambahan (Alt Text, Badge & Warna)"
            badge="Opsional"
            collapsible
            defaultOpen={false}
            description="Semua kolom di bawah ini sudah memiliki nilai default otomatis. Hanya perlu diubah jika diperlukan."
          >
            <div className="space-y-4">
              <AdminField
                id="cert-alt-en"
                label="Deskripsi Gambar / Alt Text (EN)"
                optional
                helper="Teks aksesibilitas untuk pembaca layar. Jika kosong, otomatis memakai Judul Sertifikat."
              >
                <input
                  id="cert-alt-en"
                  type="text"
                  name="alt"
                  value={formData.alt}
                  onChange={handleInputChange}
                  placeholder="Otomatis menggunakan Judul Sertifikat"
                  className={adminInputClass}
                />
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="cert-badge"
                  label="Simbol Badge"
                  optional
                  helper="Metadata opsional untuk kompatibilitas data lama."
                >
                  <input
                    id="cert-badge"
                    type="text"
                    name="badge"
                    value={formData.badge}
                    onChange={handleInputChange}
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="cert-color"
                  label="Aksen Warna"
                  optional
                >
                  <select
                    id="cert-color"
                    name="color"
                    value={formData.color}
                    onChange={handleInputChange}
                    className={adminInputClass}
                  >
                    <option value="from-blue-500 to-blue-600">Blue</option>
                    <option value="from-green-500 to-green-600">Green</option>
                    <option value="from-purple-500 to-purple-600">Purple</option>
                    <option value="from-yellow-500 to-yellow-600">Yellow</option>
                    <option value="from-cyan-500 to-cyan-600">Cyan</option>
                    <option value="from-pink-500 to-pink-600">Pink</option>
                    <option value="from-orange-500 to-orange-600">Orange</option>
                    <option value="from-slate-500 to-slate-600">Slate</option>
                  </select>
                </AdminField>
              </div>
            </div>
          </AdminSection>

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-stone-200/90 bg-white/95 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-darkLight/95 sm:sticky sm:bottom-4 sm:flex-row sm:items-center sm:justify-end">
            <Link
              to="/admin/certifications"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-stone-950 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
            >
              {loading ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  <span>Mengunggah... {uploadProgress}%</span>
                </>
              ) : (
                <span>{formData.isPublished ? "Simpan & Publikasikan" : "Simpan sebagai Draft"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCertification;
