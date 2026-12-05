import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CircleAlert, LoaderCircle, Lock } from "lucide-react";
import { AdminField, adminInputClass } from "../../components/admin/AdminFormPrimitives";
import { useFirebaseInit } from "../../hooks/useFirebaseInit";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { auth, loading } = useFirebaseInit("auth");

  const handleLogin = (e) => {
    e.preventDefault();
    if (!auth || submitting) return;
    setSubmitting(true);
    setError(false);

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        navigate("/admin/dashboard");
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="admin-page flex min-h-[100svh] items-center justify-center bg-light px-4 py-10 dark:bg-dark">
      <div className="w-full max-w-md space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-500 transition hover:text-stone-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Kembali ke halaman utama</span>
        </Link>

        <form
          onSubmit={handleLogin}
          className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-darkLight sm:p-8"
        >
          <div className="mb-6">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-stone-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <Lock className="size-5" aria-hidden="true" />
            </div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 dark:text-slate-400">
              Admin Area
            </p>
            <h1 className="mt-1 text-2xl font-black text-stone-950 dark:text-white">
              Masuk ke Dashboard
            </h1>
            <p className="mt-1 text-sm text-stone-500 dark:text-slate-400">
              Masukkan akun admin untuk mengelola proyek, sertifikasi, dan daftar film portfolio.
            </p>
          </div>

          <div className="space-y-4">
            <AdminField id="admin-email" label="Email Admin" required>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className={adminInputClass}
                required
              />
            </AdminField>

            <AdminField id="admin-password" label="Password" required>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password akun admin"
                className={adminInputClass}
                required
              />
            </AdminField>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-800/80 dark:bg-red-950/40 dark:text-red-300"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>Email atau password salah. Periksa kembali lalu coba masuk lagi.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!auth || loading || submitting}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-stone-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-stone-950 dark:hover:bg-primary dark:hover:text-white"
          >
            {(loading || submitting) && (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            )}
            <span>
              {loading ? "Menyiapkan layanan login..." : submitting ? "Memproses masuk..." : "Masuk"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
