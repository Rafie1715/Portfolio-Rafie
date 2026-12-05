import { useEffect, useRef, useState } from "react";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, CircleAlert, LoaderCircle, Plus, X } from "lucide-react";
import TechnologyLabel from "../../components/TechnologyLabel";
import {
  AdminField,
  AdminSection,
  AdminToggleCard,
  AdminUploadDropzone,
  adminInputClass,
  adminTextareaClass,
} from "../../components/admin/AdminFormPrimitives";
import { toTechnologyEntry } from "../../utils/technologies";
import { uploadImage } from "../../utils/uploadImage";
import { useFirebaseInit } from "../../hooks/useFirebaseInit";
import { useToast } from "../../hooks/useToast";

const AddProject = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [techItems, setTechItems] = useState([]);
  const [translatingFields, setTranslatingFields] = useState({});
  const debounceTimers = useRef({});
  const [newTechInput, setNewTechInput] = useState("");
  const [localizedFormData, setLocalizedFormData] = useState({
    title: "",
    shortDesc: "",
    fullDesc: "",
    challenges: "",
    solution: "",
    features: "",
  });
  const { dbFirestore, auth } = useFirebaseInit("all");

  const [formData, setFormData] = useState({
    title: "",
    shortDesc: "",
    fullDesc: "",
    challenges: "",
    solution: "",
    features: "",
    category: "web",
    liveLink: "",
    githubLink: "",
    imageFile: null,
    isPublished: true,
  });

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setHasUnsavedChanges(true);
    setError("");
  };

  const handleLocalizedInputChange = (e) => {
    const { name, value } = e.target;
    setLocalizedFormData((prev) => ({ ...prev, [name]: value }));
    setHasUnsavedChanges(true);
    setError("");
  };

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

  const handleInputChangeWithAutoTranslate = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setHasUnsavedChanges(true);
    setError("");
    if (["title", "shortDesc", "fullDesc", "challenges", "solution", "features"].includes(name)) {
      autoTranslate(name, value);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran gambar maksimal 5MB.");
      return;
    }

    setFormData((prev) => ({ ...prev, imageFile: file }));
    setHasUnsavedChanges(true);
    setError("");

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const addTechItem = () => {
    if (!newTechInput.trim()) return;
    const entries = newTechInput
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (!entries.length) return;
    setTechItems((prev) => [...prev, ...entries]);
    setNewTechInput("");
    setHasUnsavedChanges(true);
  };

  const removeTechItem = (index) => {
    setTechItems((prev) => prev.filter((_, i) => i !== index));
    setHasUnsavedChanges(true);
  };

  const isValidUrl = (url) => {
    try {
      return ["https:", "http:"].includes(new URL(url).protocol);
    } catch {
      return false;
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError("Judul proyek wajib diisi.");
      return false;
    }
    if (!formData.shortDesc.trim()) {
      setError("Ringkasan singkat (tampil di kartu proyek) wajib diisi.");
      return false;
    }
    if (!formData.fullDesc.trim()) {
      setError("Deskripsi lengkap proyek wajib diisi.");
      return false;
    }
    if (!formData.imageFile) {
      setError("Gambar thumbnail proyek wajib diunggah.");
      return false;
    }
    if (formData.liveLink && !isValidUrl(formData.liveLink)) {
      setError("Format URL Live Demo tidak valid (gunakan awalan https://).");
      return false;
    }
    if (formData.githubLink && !isValidUrl(formData.githubLink)) {
      setError("Format URL GitHub tidak valid (gunakan awalan https://).");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) return;
    if (!dbFirestore) {
      setError("Firebase belum siap. Silakan muat ulang halaman dan coba lagi.");
      return;
    }
    if (!auth?.currentUser) {
      setError("Sesi login tidak aktif. Silakan login kembali.");
      return;
    }

    setLoading(true);

    try {
      const imageUrl = await uploadImage({ file: formData.imageFile, onProgress: setUploadProgress });
      const techArray = techItems.map(toTechnologyEntry);

      const featuresArray = formData.features
        .split("\n")
        .map((f) => f.trim())
        .filter((f) => f !== "");

      const localizedFeaturesArray = localizedFormData.features
        .split("\n")
        .map((f) => f.trim())
        .filter((f) => f !== "");

      const titleEn = formData.title.trim();
      const shortDescEn = formData.shortDesc.trim();
      const fullDescEn = formData.fullDesc.trim();
      const challengesEn = formData.challenges.trim();
      const solutionEn = formData.solution.trim();
      const featuresEn = featuresArray;

      const titleId = localizedFormData.title.trim() || titleEn;
      const shortDescId = localizedFormData.shortDesc.trim() || shortDescEn;
      const fullDescId = localizedFormData.fullDesc.trim() || fullDescEn;
      const challengesId = localizedFormData.challenges.trim() || challengesEn;
      const solutionId = localizedFormData.solution.trim() || solutionEn;
      const featuresId = localizedFeaturesArray.length > 0 ? localizedFeaturesArray : featuresEn;

      await addDoc(collection(dbFirestore, "projects"), {
        title: { en: titleEn, id: titleId },
        shortDesc: { en: shortDescEn, id: shortDescId },
        fullDesc: { en: fullDescEn, id: fullDescId },
        challenges: { en: challengesEn, id: challengesId },
        solution: { en: solutionEn, id: solutionId },
        features: { en: featuresEn, id: featuresId },
        category: formData.category,
        image: imageUrl,
        techStack: techArray,
        live: formData.liveLink || null,
        github: formData.githubLink || null,
        gallery: [],
        isPublished: Boolean(formData.isPublished),
        createdAt: new Date(),
      });

      setSuccess("Proyek berhasil disimpan!");
      showToast({
        type: "success",
        title: "Proyek ditambahkan",
        message: "Proyek baru berhasil masuk ke CMS.",
      });
      setHasUnsavedChanges(false);
      setLocalizedFormData({
        title: "",
        shortDesc: "",
        fullDesc: "",
        challenges: "",
        solution: "",
        features: "",
      });
      setTimeout(() => {
        navigate("/admin/projects");
      }, 1400);
    } catch (submitError) {
      if (submitError?.code === "permission-denied") {
        setError("Gagal menyimpan: akses Firestore ditolak (permission-denied). Pastikan akun admin sudah memiliki izin.");
        showToast({ type: "error", title: "Gagal menyimpan", message: "Akses tulis Firestore ditolak." });
      } else if (submitError?.code === "unauthenticated") {
        setError("Sesi login telah berakhir. Silakan login kembali.");
        showToast({ type: "error", title: "Sesi berakhir", message: "Silakan login ulang sebelum menyimpan proyek." });
      } else {
        setError(`Gagal menyimpan proyek: ${submitError.message || submitError}`);
        showToast({ type: "error", title: "Gagal menyimpan", message: submitError?.message || String(submitError) });
      }
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleCancel = () => {
    if (hasUnsavedChanges && !window.confirm("Buang perubahan yang belum disimpan?")) {
      return;
    }
    navigate("/admin/projects");
  };

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    const timers = debounceTimers.current;
    return () => {
      Object.values(timers).forEach((timerId) => clearTimeout(timerId));
    };
  }, []);

  return (
    <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Kembali ke daftar proyek"
              className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-darkLight dark:text-slate-300 dark:hover:border-white/30"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
                Admin · Proyek
              </p>
              <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white sm:text-3xl">
                Tambah Proyek Baru
              </h1>
              <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                Isi kolom berlabel <span className="font-semibold text-rose-600 dark:text-rose-400">Wajib</span> terlebih dahulu. Versi Bahasa Indonesia diterjemahkan otomatis di langkah terakhir.
              </p>
            </div>
          </div>

          {hasUnsavedChanges && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60">
              Belum disimpan
            </span>
          )}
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
            title="Informasi Dasar Proyek (Bahasa Inggris)"
            description="Judul, kategori, dan penjelasan utama yang tampil pada kartu proyek dan halaman detail."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="project-title-en"
                  label="Judul Proyek"
                  required
                  helper="Nama aplikasi atau proyek yang ingin ditampilkan ke publik."
                >
                  <input
                    id="project-title-en"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Contoh: RestUP — Sleep Quality Monitoring App"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="project-category"
                  label="Kategori Proyek"
                  required
                  helper="Dipakai untuk filter kategori di halaman Projects."
                >
                  <select
                    id="project-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className={adminInputClass}
                  >
                    <option value="web">Web Development</option>
                    <option value="mobile">Mobile App (Android / Cross-platform)</option>
                    <option value="python">AI / Machine Learning / Python</option>
                    <option value="ui">UI/UX Design</option>
                    <option value="java">Java Desktop / Backend</option>
                    <option value="flutter">Flutter</option>
                    <option value="game">Game / Simulation</option>
                  </select>
                </AdminField>
              </div>

              <AdminField
                id="project-short-en"
                label="Ringkasan Singkat (Tampil di Kartu)"
                required
                counter={`${formData.shortDesc.length} karakter`}
                helper="Tulis 1–2 kalimat singkat tentang apa yang dibuat dan hasil utamanya."
              >
                <textarea
                  id="project-short-en"
                  name="shortDesc"
                  value={formData.shortDesc}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder="Contoh: An Android application built with Kotlin and Random Forest to monitor sleep quality..."
                  rows={2}
                  className={adminTextareaClass}
                />
              </AdminField>

              <AdminField
                id="project-full-en"
                label="Deskripsi Lengkap (Halaman Detail)"
                required
                helper="Jelaskan latar belakang proyek, peran kamu, dan cara kerja aplikasinya."
              >
                <textarea
                  id="project-full-en"
                  name="fullDesc"
                  value={formData.fullDesc}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder="Jelaskan konteks masalah, arsitektur, dan kontribusi utama kamu di proyek ini..."
                  rows={5}
                  className={adminTextareaClass}
                />
              </AdminField>
            </div>
          </AdminSection>

          <AdminSection
            step="02"
            title="Studi Kasus: Tantangan, Solusi & Fitur"
            badge="Opsional"
            description="Membantu rekruter memahami cara berpikir teknis dan fitur utama yang kamu bangun."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="project-challenge-en"
                  label="Tantangan Teknis (Challenge)"
                  optional
                  helper="Kendala utama yang kamu hadapi saat membangun proyek."
                >
                  <textarea
                    id="project-challenge-en"
                    name="challenges"
                    value={formData.challenges}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Contoh: Menjaga performa pagination API agar tetap lancar saat data bertambah..."
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>

                <AdminField
                  id="project-solution-en"
                  label="Solusi yang Dibangun (Solution)"
                  optional
                  helper="Keputusan teknis atau arsitektur yang dipakai untuk menyelesaikannya."
                >
                  <textarea
                    id="project-solution-en"
                    name="solution"
                    value={formData.solution}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Contoh: Menerapkan MVVM, Coroutines, dan Paging 3 untuk manajemen state asinkron..."
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="project-features-en"
                label="Daftar Fitur Utama"
                optional
                helper="Pisahkan setiap fitur dengan tombol Enter (1 baris = 1 poin fitur)."
              >
                <textarea
                  id="project-features-en"
                  name="features"
                  value={formData.features}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder={"Authentication with Firebase\nInteractive Dashboard\nResponsive Dark Mode"}
                  rows={4}
                  className={adminTextareaClass}
                />
              </AdminField>
            </div>
          </AdminSection>

          <AdminSection
            step="03"
            title="Tech Stack & Tautan"
            badge="Opsional"
            description="Logo teknologi akan muncul otomatis berdasarkan nama teknologi yang dimasukkan."
          >
            <div className="space-y-5">
              <AdminField
                id="project-tech-input"
                label="Teknologi yang Digunakan"
                optional
                helper="Ketik nama teknologi (bisa dipisah koma, misal: Kotlin, Firebase, Retrofit) lalu tekan Enter atau klik Tambah."
              >
                <div className="flex gap-2">
                  <input
                    id="project-tech-input"
                    type="text"
                    value={newTechInput}
                    onChange={(e) => setNewTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechItem();
                      }
                    }}
                    placeholder="Contoh: Kotlin, React, .NET, PostgreSQL"
                    className={adminInputClass}
                  />
                  <button
                    type="button"
                    onClick={addTechItem}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-stone-950 px-4 text-sm font-semibold text-white transition hover:bg-primary dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Tambah
                  </button>
                </div>

                {techItems.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {techItems.map((tech, idx) => (
                      <span
                        key={`${tech}-${idx}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <TechnologyLabel technology={tech} />
                        <button
                          type="button"
                          onClick={() => removeTechItem(idx)}
                          aria-label={`Hapus ${tech}`}
                          className="rounded p-0.5 text-stone-400 transition hover:text-rose-600"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="project-live"
                  label="Link Live Demo / Website"
                  optional
                  helper="Kosongkan jika proyek tidak di-deploy ke web."
                >
                  <input
                    id="project-live"
                    type="url"
                    name="liveLink"
                    value={formData.liveLink}
                    onChange={handleInputChange}
                    placeholder="https://nama-proyek.netlify.app"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="project-github"
                  label="Link Repository GitHub"
                  optional
                  helper="Tautan kode sumber publik proyek di GitHub."
                >
                  <input
                    id="project-github"
                    type="url"
                    name="githubLink"
                    value={formData.githubLink}
                    onChange={handleInputChange}
                    placeholder="https://github.com/Rafie1715/nama-repo"
                    className={adminInputClass}
                  />
                </AdminField>
              </div>
            </div>
          </AdminSection>

          <AdminSection
            step="04"
            title="Thumbnail & Status Publikasi"
            description="Unggah gambar sampul proyek dan tentukan apakah proyek langsung tampil di portofolio publik."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
              <AdminField
                id="project-thumbnail"
                label="Gambar Thumbnail Proyek"
                required
                helper="Disarankan rasio landscape 16:9 agar tampil pas di kartu proyek."
              >
                <AdminUploadDropzone
                  id="project-thumbnail"
                  previewUrl={imagePreview}
                  onChange={handleImageChange}
                  emptyTitle="Klik untuk unggah thumbnail"
                />
              </AdminField>

              <div className="md:pt-7">
                <AdminToggleCard
                  id="project-publish"
                  checked={formData.isPublished}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, isPublished: e.target.checked }));
                    setHasUnsavedChanges(true);
                  }}
                  title="Langsung tampilkan di halaman publik"
                  description="Jika tidak dicentang, proyek akan disimpan sebagai Draft dan tidak terlihat oleh pengunjung."
                />
              </div>
            </div>
          </AdminSection>

          <AdminSection
            step="05"
            title="Versi Bahasa Indonesia (Terjemahan Otomatis)"
            badge="Opsional"
            collapsible
            defaultOpen={false}
            description="Diisi otomatis dari kolom Bahasa Inggris di atas. Buka bagian ini jika kamu ingin menyempurnakan terjemahannya secara manual."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="project-title-id"
                  label="Judul Proyek (ID)"
                  optional
                  translating={Boolean(translatingFields.title)}
                >
                  <input
                    id="project-title-id"
                    type="text"
                    name="title"
                    value={localizedFormData.title}
                    onChange={handleLocalizedInputChange}
                    placeholder="Otomatis mengikuti judul Bahasa Inggris jika kosong"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="project-short-id"
                  label="Ringkasan Singkat (ID)"
                  optional
                  translating={Boolean(translatingFields.shortDesc)}
                >
                  <textarea
                    id="project-short-id"
                    name="shortDesc"
                    value={localizedFormData.shortDesc}
                    onChange={handleLocalizedInputChange}
                    placeholder="Ringkasan kartu dalam Bahasa Indonesia"
                    rows={2}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="project-full-id"
                label="Deskripsi Lengkap (ID)"
                optional
                translating={Boolean(translatingFields.fullDesc)}
              >
                <textarea
                  id="project-full-id"
                  name="fullDesc"
                  value={localizedFormData.fullDesc}
                  onChange={handleLocalizedInputChange}
                  placeholder="Penjelasan lengkap proyek dalam Bahasa Indonesia"
                  rows={4}
                  className={adminTextareaClass}
                />
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="project-challenge-id"
                  label="Tantangan Teknis (ID)"
                  optional
                  translating={Boolean(translatingFields.challenges)}
                >
                  <textarea
                    id="project-challenge-id"
                    name="challenges"
                    value={localizedFormData.challenges}
                    onChange={handleLocalizedInputChange}
                    placeholder="Kendala yang dihadapi (Bahasa Indonesia)"
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>

                <AdminField
                  id="project-solution-id"
                  label="Solusi (ID)"
                  optional
                  translating={Boolean(translatingFields.solution)}
                >
                  <textarea
                    id="project-solution-id"
                    name="solution"
                    value={localizedFormData.solution}
                    onChange={handleLocalizedInputChange}
                    placeholder="Solusi teknis yang diterapkan (Bahasa Indonesia)"
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="project-features-id"
                label="Daftar Fitur Utama (ID)"
                optional
                translating={Boolean(translatingFields.features)}
                helper="1 baris = 1 poin fitur."
              >
                <textarea
                  id="project-features-id"
                  name="features"
                  value={localizedFormData.features}
                  onChange={handleLocalizedInputChange}
                  placeholder={"Autentikasi Firebase\nDashboard Interaktif\nMode Gelap Responsif"}
                  rows={4}
                  className={adminTextareaClass}
                />
              </AdminField>
            </div>
          </AdminSection>

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-stone-200/90 bg-white/95 p-4 shadow-sm backdrop-blur dark:border-white/10 dark:bg-darkLight/95 sm:sticky sm:bottom-4 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="min-h-11 rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Batal
            </button>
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

export default AddProject;
