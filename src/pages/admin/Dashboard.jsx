import { useState } from "react";
import { signOut } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  ExternalLink,
  Film,
  FolderKanban,
  Gamepad2,
  LogOut,
  Plus,
} from "lucide-react";
import { useFirebaseInit } from "../../hooks/useFirebaseInit";

const adminModules = [
  {
    step: "01",
    title: "Proyek Portfolio",
    description:
      "Tambah studi kasus baru lengkap dengan gambar thumbnail, tech stack, tautan demo/GitHub, serta terjemahan otomatis.",
    icon: FolderKanban,
    primaryAction: {
      label: "Tambah Proyek Baru",
      to: "/admin/add-project",
      icon: Plus,
    },
    secondaryAction: {
      label: "Kelola Semua Proyek",
      to: "/admin/projects",
      icon: ArrowRight,
    },
  },
  {
    step: "02",
    title: "Sertifikasi & Lisensi",
    description:
      "Unggah sertifikat baru, atur urutan tampil pada halaman About, dan kelola lembaga penerbit serta tautan kredensial.",
    icon: Award,
    primaryAction: {
      label: "Tambah Sertifikat Baru",
      to: "/admin/add-certification",
      icon: Plus,
    },
    secondaryAction: {
      label: "Kelola Semua Sertifikasi",
      to: "/admin/certifications",
      icon: ArrowRight,
    },
  },
  {
    step: "03",
    title: "Daftar Film & Series (AFK)",
    description:
      "Kurasi film dan serial TV yang sudah ditonton maupun watchlist menggunakan TMDB ID, catatan pribadi, dan urutan tampil.",
    icon: Film,
    primaryAction: {
      label: "Kelola Film & Series",
      to: "/admin/movie-picks",
      icon: ArrowRight,
    },
    secondaryAction: {
      label: "Pratinjau Halaman AFK",
      to: "/admin/cinema-log-preview",
      icon: ExternalLink,
    },
  },
  {
    step: "04",
    title: "Daftar Game (AFK)",
    description:
      "Kurasi game yang sedang dimainkan, sudah tamat, dan wishlist menggunakan slug atau ID dari RAWG.io.",
    icon: Gamepad2,
    primaryAction: {
      label: "Kelola Daftar Game",
      to: "/admin/games",
      icon: ArrowRight,
    },
    secondaryAction: {
      label: "Lihat Halaman AFK",
      to: "/afk",
      icon: ExternalLink,
    },
  },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const { auth } = useFirebaseInit("auth");
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (!auth || loggingOut) return;

    try {
      setLoggingOut(true);
      await signOut(auth);
      navigate("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="admin-page min-h-screen bg-light px-4 pb-16 pt-8 dark:bg-dark sm:pt-24 md:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 border-b border-stone-200/90 pb-6 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
              Admin Area
            </p>
            <h1 className="mt-1 text-3xl font-black text-stone-950 dark:text-white sm:text-4xl">
              Dashboard Portfolio
            </h1>
            <p className="mt-1.5 text-sm text-stone-500 dark:text-slate-400">
              Pilih bagian konten di bawah ini untuk menambah, mengubah, atau meninjau data website portfolio.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {adminModules.map((module) => {
            const ModuleIcon = module.icon;
            const PrimaryIcon = module.primaryAction.icon;
            const SecondaryIcon = module.secondaryAction.icon;

            return (
              <section
                key={module.step}
                className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-darkLight"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-bold text-primary">
                      {module.step}
                    </span>
                    <span className="flex size-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <ModuleIcon className="size-5" aria-hidden="true" />
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-stone-950 dark:text-white">
                    {module.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-slate-400">
                    {module.description}
                  </p>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-stone-100 pt-5 dark:border-white/10">
                  <Link
                    to={module.primaryAction.to}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-stone-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
                  >
                    <span>{module.primaryAction.label}</span>
                    <PrimaryIcon className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={module.secondaryAction.to}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:border-stone-900 hover:text-stone-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/30"
                  >
                    <span>{module.secondaryAction.label}</span>
                    <SecondaryIcon className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            );
          })}
        </div>

        <section className="flex flex-col gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-darkLight sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
              Pratinjau Cepat
            </p>
            <h2 className="mt-1 text-base font-bold text-stone-950 dark:text-white">
              Cek hasil perubahan di halaman publik
            </h2>
            <p className="mt-0.5 text-xs text-stone-500 dark:text-slate-400 sm:text-sm">
              Buka halaman portfolio publik untuk memastikan proyek dan sertifikasi sudah tampil rapi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/projects"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 transition hover:border-stone-900 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/30"
            >
              <span>Halaman Proyek</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-800 transition hover:border-stone-900 hover:bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/30"
            >
              <span>Halaman About & Sertifikasi</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
