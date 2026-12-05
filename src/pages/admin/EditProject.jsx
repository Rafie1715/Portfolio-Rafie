import { useEffect, useRef, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate, useParams } from "react-router-dom";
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

const EditProject = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();

  const [translatingFields, setTranslatingFields] = useState({});
  const debounceTimers = useRef({});
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [techItems, setTechItems] = useState([]);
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
    currentImage: "",
    isPublished: true,
  });

  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const getLocalizedText = (value) => {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") return value.en || value.id || "";
    return "";
  };

  const getLocalizedIdText = (value) => {
    if (typeof value === "string") return "";
    if (value && typeof value === "object") return value.id || value.en || "";
    return "";
  };

  const getLocalizedFeatureText = (value) => {
    if (Array.isArray(value)) return value.join("\n");
    if (value && typeof value === "object") {
      const list = value.id || value.en || [];
      return Array.isArray(list) ? list.join("\n") : String(list);
    }
    return "";
  };

  const getLocalizedArray = (value) => {
    if (Array.isArray(value)) return value;
    if (value && typeof value === "object") {
      if (Array.isArray(value.en)) return value.en;
      if (Array.isArray(value.id)) return value.id;
    }
    return [];
  };

  useEffect(() => {
    const fetchProject = async () => {
      if (!dbFirestore || !id) return;

      try {
        setInitialLoading(true);
        const docRef = doc(dbFirestore, "projects", id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setError("Data proyek tidak ditemukan.");
          return;
        }

        const data = docSnap.data();

        const prefilledTech = Array.isArray(data.techStack)
          ? data.techStack
              .map((item) => (typeof item === "string" ? item : item?.name || ""))
              .filter(Boolean)
          : [];

        const featuresArray = getLocalizedArray(data.features);

        setFormData({
          title: getLocalizedText(data.title),
          shortDesc: getLocalizedText(data.shortDesc),
          fullDesc: getLocalizedText(data.fullDesc),
          challenges: getLocalizedText(data.challenges),
          solution: getLocalizedText(data.solution),
          features: featuresArray.join("\n"),
          category: data.category || "web",
          liveLink: data.live || "",
          githubLink: data.github || "",
          imageFile: null,
          currentImage: data.image || "",
          isPublished: data.isPublished === true,
        });

        setLocalizedFormData({
          title: getLocalizedIdText(data.title),
          shortDesc: getLocalizedIdText(data.shortDesc),
          fullDesc: getLocalizedIdText(data.fullDesc),
          challenges: getLocalizedIdText(data.challenges),
          solution: getLocalizedIdText(data.solution),
          features: getLocalizedFeatureText(data.features),
        });

        setImagePreview(data.image || null);
        setTechItems(prefilledTech);
      } catch (fetchError) {
        console.error("Error fetching project:", fetchError);
        setError("Gagal memuat data proyek. Silakan muat ulang halaman.");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchProject();
  }, [dbFirestore, id]);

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
    if (!formData.currentImage && !formData.imageFile) {
      setError("Gambar thumbnail proyek wajib tersedia.");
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

  const uploadImageIfNeeded = async () => {
    if (!formData.imageFile) return formData.currentImage || "";
    return uploadImage({ file: formData.imageFile, onProgress: setUploadProgress });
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
      const imageUrl = await uploadImageIfNeeded();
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

      const titleId = localizedFormData.title.trim() || titleEn;
      const shortDescId = localizedFormData.shortDesc.trim() || shortDescEn;
      const fullDescId = localizedFormData.fullDesc.trim() || fullDescEn;
      const challengesId = localizedFormData.challenges.trim() || challengesEn;
      const solutionId = localizedFormData.solution.trim() || solutionEn;
      const featuresId = localizedFeaturesArray.length > 0 ? localizedFeaturesArray : featuresArray;

      await updateDoc(doc(dbFirestore, "projects", id), {
        title: { en: titleEn, id: titleId },
        shortDesc: { en: shortDescEn, id: shortDescId },
        fullDesc: { en: fullDescEn, id: fullDescId },
        challenges: { en: challengesEn, id: challengesId },
        solution: { en: solutionEn, id: solutionId },
        features: { en: featuresArray, id: featuresId },
        category: formData.category,
        image: imageUrl,
        techStack: techArray,
        live: formData.liveLink || null,
        github: formData.githubLink || null,
        updatedAt: new Date(),
        isPublished: formData.isPublished,
      });

      setSuccess("Perubahan proyek berhasil disimpan!");
      showToast({
        type: "success",
        title: "Proyek diperbarui",
        message: "Perubahan telah disimpan ke CMS.",
      });
      setHasUnsavedChanges(false);
      setTimeout(() => {
        navigate("/admin/projects");
      }, 1200);
    } catch (submitError) {
      if (submitError?.code === "permission-denied") {
        setError("Gagal memperbarui: akses Firestore ditolak (permission-denied).");
        showToast({ type: "error", title: "Gagal memperbarui", message: "Akses tulis Firestore ditolak." });
      } else if (submitError?.code === "unauthenticated") {
        setError("Sesi login telah berakhir. Silakan login kembali.");
        showToast({ type: "error", title: "Sesi berakhir", message: "Silakan login ulang sebelum menyimpan." });
      } else {
        setError(`Gagal memperbarui proyek: ${submitError.message || submitError}`);
        showToast({ type: "error", title: "Gagal memperbarui", message: submitError?.message || String(submitError) });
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

  if (initialLoading) {
    return (
      <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white p-10 text-sm text-stone-600 dark:border-white/10 dark:bg-darkLight dark:text-slate-300">
          <LoaderCircle className="size-4 animate-spin text-primary" aria-hidden="true" />
          <span>Memuat data proyek...</span>
        </div>
      </div>
    );
  }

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
                Edit Proyek
              </h1>
              <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
                Perbarui informasi proyek yang sudah ada. Mengubah teks Bahasa Inggris akan otomatis memperbarui saran terjemahan Bahasa Indonesia.
              </p>
            </div>
          </div>

          {hasUnsavedChanges && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60">
              Ada perubahan belum disimpan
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
            description="Judul, kategori, dan deskripsi utama proyek yang tampil pada katalog publik."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="edit-project-title-en"
                  label="Judul Proyek"
                  required
                  helper="Nama proyek yang tampil di kartu dan halaman detail."
                >
                  <input
                    id="edit-project-title-en"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Contoh: Personal Portfolio Website"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-project-category"
                  label="Kategori Proyek"
                  required
                  helper="Menentukan filter domain pada halaman Projects."
                >
                  <select
                    id="edit-project-category"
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
                id="edit-project-short-en"
                label="Ringkasan Singkat (Tampil di Kartu)"
                required
                counter={`${formData.shortDesc.length} karakter`}
                helper="Ringkasan 1–2 kalimat yang muncul di kartu katalog."
              >
                <textarea
                  id="edit-project-short-en"
                  name="shortDesc"
                  value={formData.shortDesc}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder="Ringkasan singkat proyek..."
                  rows={2}
                  className={adminTextareaClass}
                />
              </AdminField>

              <AdminField
                id="edit-project-full-en"
                label="Deskripsi Lengkap (Halaman Detail)"
                required
                helper="Penjelasan menyeluruh tentang proyek, konteks, dan hasil."
              >
                <textarea
                  id="edit-project-full-en"
                  name="fullDesc"
                  value={formData.fullDesc}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder="Penjelasan lengkap proyek..."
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
            description="Detail teknis yang muncul di halaman studi kasus proyek."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="edit-project-challenge-en"
                  label="Tantangan Teknis (Challenge)"
                  optional
                >
                  <textarea
                    id="edit-project-challenge-en"
                    name="challenges"
                    value={formData.challenges}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Kendala yang dihadapi saat membangun proyek..."
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-project-solution-en"
                  label="Solusi yang Dibangun (Solution)"
                  optional
                >
                  <textarea
                    id="edit-project-solution-en"
                    name="solution"
                    value={formData.solution}
                    onChange={handleInputChangeWithAutoTranslate}
                    placeholder="Cara teknis yang dipakai untuk menyelesaikannya..."
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="edit-project-features-en"
                label="Daftar Fitur Utama"
                optional
                helper="Pisahkan setiap fitur dengan Enter (1 baris = 1 poin fitur)."
              >
                <textarea
                  id="edit-project-features-en"
                  name="features"
                  value={formData.features}
                  onChange={handleInputChangeWithAutoTranslate}
                  placeholder={"Login System\nDark Mode\nReal-time Sync"}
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
            description="Logo teknologi otomatis dikenali dari nama yang kamu ketik."
          >
            <div className="space-y-5">
              <AdminField
                id="edit-project-tech-input"
                label="Teknologi yang Digunakan"
                optional
                helper="Ketik nama teknologi (bisa dipisah koma) lalu tekan Enter atau klik Tambah."
              >
                <div className="flex gap-2">
                  <input
                    id="edit-project-tech-input"
                    type="text"
                    value={newTechInput}
                    onChange={(e) => setNewTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechItem();
                      }
                    }}
                    placeholder="Contoh: React, Firebase, Tailwind CSS"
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
                  id="edit-project-live"
                  label="Link Live Demo / Website"
                  optional
                >
                  <input
                    id="edit-project-live"
                    type="url"
                    name="liveLink"
                    value={formData.liveLink}
                    onChange={handleInputChange}
                    placeholder="https://example.com"
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-project-github"
                  label="Link Repository GitHub"
                  optional
                >
                  <input
                    id="edit-project-github"
                    type="url"
                    name="githubLink"
                    value={formData.githubLink}
                    onChange={handleInputChange}
                    placeholder="https://github.com/Rafie1715/repo"
                    className={adminInputClass}
                  />
                </AdminField>
              </div>
            </div>
          </AdminSection>

          <AdminSection
            step="04"
            title="Thumbnail & Status Publikasi"
            description="Biarkan gambar apa adanya jika tidak ingin mengganti thumbnail saat ini."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
              <AdminField
                id="edit-project-thumbnail"
                label="Gambar Thumbnail Proyek"
                required
              >
                <AdminUploadDropzone
                  id="edit-project-thumbnail"
                  previewUrl={imagePreview}
                  onChange={handleImageChange}
                  emptyTitle="Klik untuk unggah thumbnail baru"
                  replaceHint="Biarkan seperti ini jika tidak ingin mengganti gambar saat ini."
                />
              </AdminField>

              <div className="md:pt-7">
                <AdminToggleCard
                  id="edit-project-publish"
                  checked={formData.isPublished}
                  onChange={(event) => {
                    setFormData((current) => ({ ...current, isPublished: event.target.checked }));
                    setHasUnsavedChanges(true);
                  }}
                  title="Tampilkan di halaman publik (Published)"
                  description="Jika dimatikan, proyek akan disembunyikan dari halaman Projects publik (status Draft)."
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
            description="Buka bagian ini untuk mengecek atau mengedit langsung teks Bahasa Indonesia proyek ini."
          >
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="edit-project-title-id"
                  label="Judul Proyek (ID)"
                  optional
                  translating={Boolean(translatingFields.title)}
                >
                  <input
                    id="edit-project-title-id"
                    type="text"
                    name="title"
                    value={localizedFormData.title}
                    onChange={handleLocalizedInputChange}
                    className={adminInputClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-project-short-id"
                  label="Ringkasan Singkat (ID)"
                  optional
                  translating={Boolean(translatingFields.shortDesc)}
                >
                  <textarea
                    id="edit-project-short-id"
                    name="shortDesc"
                    value={localizedFormData.shortDesc}
                    onChange={handleLocalizedInputChange}
                    rows={2}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="edit-project-full-id"
                label="Deskripsi Lengkap (ID)"
                optional
                translating={Boolean(translatingFields.fullDesc)}
              >
                <textarea
                  id="edit-project-full-id"
                  name="fullDesc"
                  value={localizedFormData.fullDesc}
                  onChange={handleLocalizedInputChange}
                  rows={4}
                  className={adminTextareaClass}
                />
              </AdminField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AdminField
                  id="edit-project-challenge-id"
                  label="Tantangan Teknis (ID)"
                  optional
                  translating={Boolean(translatingFields.challenges)}
                >
                  <textarea
                    id="edit-project-challenge-id"
                    name="challenges"
                    value={localizedFormData.challenges}
                    onChange={handleLocalizedInputChange}
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>

                <AdminField
                  id="edit-project-solution-id"
                  label="Solusi (ID)"
                  optional
                  translating={Boolean(translatingFields.solution)}
                >
                  <textarea
                    id="edit-project-solution-id"
                    name="solution"
                    value={localizedFormData.solution}
                    onChange={handleLocalizedInputChange}
                    rows={3}
                    className={adminTextareaClass}
                  />
                </AdminField>
              </div>

              <AdminField
                id="edit-project-features-id"
                label="Daftar Fitur Utama (ID)"
                optional
                translating={Boolean(translatingFields.features)}
                helper="1 baris = 1 poin fitur."
              >
                <textarea
                  id="edit-project-features-id"
                  name="features"
                  value={localizedFormData.features}
                  onChange={handleLocalizedInputChange}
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

export default EditProject;
