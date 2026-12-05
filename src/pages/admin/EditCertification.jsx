import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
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
import { updateCertification } from "../../utils/certificationAdminApi";

const EditCertification = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const { dbFirestore, auth } = useFirebaseInit("all");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");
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
    order: 0,
    isPublished: true,
    imageFile: null,
    currentImage: "",
  });

  const [localizedFormData, setLocalizedFormData] = useState({
    title: "",
    issuer: "",
    category: "",
    alt: "",
  });

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const getText = (value) => {
    if (!value) return "";
    if (typeof value === "object") return value.en || value.id || "";
    return String(value);
  };

  const getIdText = (value) => {
    if (!value) return "";
    if (typeof value === "object") return value.id || value.en || "";
    return "";
  };

  useEffect(() => {
    const fetchCertification = async () => {
      if (!dbFirestore || !id) return;

      try {
        setInitialLoading(true);
        const snapshot = await getDoc(doc(dbFirestore, "certifications", id));

        if (!snapshot.exists()) {
          setError("Data sertifikat tidak ditemukan.");
          return;
        }

        const data = snapshot.data();
        setFormData({
          title: getText(data.title),
          issuer: getText(data.issuer),
          category: getText(data.category),
          date: data.date || "",
          link: data.link || "",
          alt: getText(data.alt),
          badge: data.badge || "🏆",
          color: data.color || "from-blue-500 to-blue-600",
          order: typeof data.order === "number" ? data.order : 0,
          isPublished: data.isPublished !== false,
          imageFile: null,
          currentImage: data.img || "",
        });

        setLocalizedFormData({
          title: getIdText(data.title),
          issuer: getIdText(data.issuer),
          category: getIdText(data.category),
          alt: getIdText(data.alt),
        });
      } catch (err) {
        console.error("Error fetching certification:", err);
        setError("Gagal memuat data sertifikat.");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchCertification();
  }, [dbFirestore, id]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!dbFirestore || !id) {
      setError("Firebase belum siap. Silakan coba lagi.");
      return;
    }

    if (!formData.title.trim()) {
      setError("Judul sertifikat wajib diisi.");
      return;
    }

    if (!formData.issuer.trim()) {
      setError("Lembaga penerbit (Issuer) wajib diisi.");
      return;
    }

    if (!isValidHttpUrl(formData.link.trim())) {
      setError("Link verifikasi harus berupa URL valid (awalan http:// atau https://).");
      return;
    }

    setLoading(true);
    setError("");

    try {
      let imageUrl = formData.currentImage;

      if (formData.imageFile) {
        imageUrl = await uploadImage({ file: formData.imageFile, onProgress: setUploadProgress });
      }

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
        order: Number(formData.order) > 0 ? Number(formData.order) : 0,
        isPublished: Boolean(formData.isPublished),
        img: imageUrl,
        updatedAt: new Date(),
      };

      await updateCertification({ auth, id, payload });

      setSuccess("Perubahan sertifikat berhasil disimpan!");
      showToast({
        type: "success",
        title: "Sertifikat diperbarui",
        message: "Perubahan sertifikat telah disimpan.",
      });

      setTimeout(() => navigate("/admin/certifications"), 1200);
    } catch (err) {
      if (err?.code === "permission-denied") {
        setError("Gagal memperbarui: akses Firestore ditolak (permission-denied).");
        showToast({ type: "error", title: "Gagal memperbarui", message: "Akses tulis Firestore ditolak." });
      } else if (err?.code === "unauthenticated") {
        setError("Sesi login telah berakhir. Silakan login kembali.");
        showToast({ type: "error", title: "Sesi berakhir", message: "Silakan login kembali sebelum menyimpan." });
      } else {
        setError(`Gagal memperbarui sertifikat: ${err?.message || String(err)}`);
        showToast({ type: "error", title: "Gagal memperbarui", message: err?.message || String(err) });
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

  if (initialLoading) {
    return (
      <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white p-10 text-sm text-stone-600 dark:border-white/10 dark:bg-darkLight dark:text-slate-300">
          <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden="true" />
          <span>Memuat data sertifikat...</span>
        </div>
      </div>
    );
  }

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
              Edit Sertifikat
            </h1>
            <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
              Perbarui detail sertifikat, ganti gambar, atau atur urutan tampil dan status publikasinya.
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
                  id="edit-cert-title-en"
                  label="Judul Sertifikat"
                  required
                >
                  <input
                    id="edit-cert-title-en"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Contoh: Google AI Professional Certificate"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-cert-issuer-en"
                  label="Lembaga Penerbit (Issuer)"
                  required
                >
                  <input
                    id="edit-cert-issuer-en"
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
                  id="edit-cert-category-en"
                  label="Kategori"
                  optional
                >
                  <input
                    id="edit-cert-category-en"
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="Contoh: Android, Web, AI/ML"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-cert-date"
                  label="Bulan / Tahun Terbit"
                  optional
                >
                  <input
                    id="edit-cert-date"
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
                id="edit-cert-link"
                label="Link Verifikasi Kredensial"
                optional
                helper="URL resmi untuk mengecek sertifikat. Kosongkan jika tidak tersedia."
              >
                <input
                  id="edit-cert-link"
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
            title="Gambar Sertifikat, Urutan & Publikasi"
            description="Biarkan gambar apa adanya jika tidak ingin mengganti gambar saat ini."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
              <AdminField
                id="edit-cert-thumbnail"
                label="Foto / Gambar Sertifikat"
                optional
              >
                <AdminUploadDropzone
                  id="edit-cert-thumbnail"
                  previewUrl={imagePreview || formData.currentImage}
                  onChange={handleImageChange}
                  emptyTitle="Klik untuk unggah gambar sertifikat"
                  replaceHint="Biarkan seperti ini jika tidak ingin mengganti gambar saat ini."
                />
              </AdminField>

              <div className="space-y-4 md:pt-7">
                <AdminToggleCard
                  id="edit-cert-publish"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))}
                  title="Tampilkan di halaman publik (Published)"
                  description="Jika dimatikan, sertifikat disembunyikan dari halaman About publik."
                />

                <AdminField
                  id="edit-cert-order"
                  label="Urutan Tampil (Order)"
                  optional
                  helper="Angka lebih kecil tampil lebih awal (misal: 1 tampil paling depan)."
                >
                  <input
                    id="edit-cert-order"
                    type="number"
                    min="0"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    className={adminInputClass}
                  />
                </AdminField>
              </div>
            </div>
          </AdminSection>

          <AdminSection
            step="03"
            title="Versi Bahasa Indonesia (Terjemahan Otomatis)"
            badge="Opsional"
            collapsible
            defaultOpen={false}
            description="Buka bagian ini jika ingin menyempurnakan teks Bahasa Indonesia secara manual."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AdminField
                id="edit-cert-title-id"
                label="Judul Sertifikat (ID)"
                optional
                translating={Boolean(translatingFields.title)}
              >
                <input
                  id="edit-cert-title-id"
                  type="text"
                  name="title"
                  value={localizedFormData.title}
                  onChange={handleLocalizedInputChange}
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="edit-cert-issuer-id"
                label="Lembaga Penerbit (ID)"
                optional
                translating={Boolean(translatingFields.issuer)}
              >
                <input
                  id="edit-cert-issuer-id"
                  type="text"
                  name="issuer"
                  value={localizedFormData.issuer}
                  onChange={handleLocalizedInputChange}
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="edit-cert-category-id"
                label="Kategori (ID)"
                optional
                translating={Boolean(translatingFields.category)}
              >
                <input
                  id="edit-cert-category-id"
                  type="text"
                  name="category"
                  value={localizedFormData.category}
                  onChange={handleLocalizedInputChange}
                  className={adminInputClass}
                />
              </AdminField>

              <AdminField
                id="edit-cert-alt-id"
                label="Deskripsi Gambar / Alt Text (ID)"
                optional
                translating={Boolean(translatingFields.alt)}
              >
                <input
                  id="edit-cert-alt-id"
                  type="text"
                  name="alt"
                  value={localizedFormData.alt}
                  onChange={handleLocalizedInputChange}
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
            description="Pengaturan lanjutan opsional. Boleh dibiarkan dengan nilai yang ada."
          >
            <div className="space-y-4">
              <AdminField
                id="edit-cert-alt-en"
                label="Deskripsi Gambar / Alt Text (EN)"
                optional
                helper="Otomatis mengikuti Judul Sertifikat jika dikosongkan."
              >
                <input
                  id="edit-cert-alt-en"
                  type="text"
                  name="alt"
                  value={formData.alt}
                  onChange={handleInputChange}
                  className={adminInputClass}
                />
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="edit-cert-badge"
                  label="Simbol Badge"
                  optional
                >
                  <input
                    id="edit-cert-badge"
                    type="text"
                    name="badge"
                    value={formData.badge}
                    onChange={handleInputChange}
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-cert-color"
                  label="Aksen Warna"
                  optional
                >
                  <select
                    id="edit-cert-color"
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
                  <span>Menyimpan... {uploadProgress > 0 ? `${uploadProgress}%` : ""}</span>
                </>
              ) : (
                <span>Simpan Perubahan</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCertification;
