import { useState } from "react";
import { ChevronDown, CloudUpload, LoaderCircle } from "lucide-react";

export const adminInputClass =
  "min-h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500";

export const adminTextareaClass =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 resize-y";

export function AdminSection({
  step,
  title,
  description,
  badge,
  collapsible = false,
  defaultOpen = true,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-darkLight sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {step && (
              <span className="font-mono text-xs font-bold text-primary">
                {step}
              </span>
            )}
            <h2 className="text-base font-bold text-stone-950 dark:text-white sm:text-lg">
              {title}
            </h2>
            {badge && (
              <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-600 dark:bg-slate-800 dark:text-slate-300">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-1 text-xs leading-5 text-stone-500 dark:text-slate-400 sm:text-sm">
              {description}
            </p>
          )}
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-stone-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <span>{open ? "Sembunyikan" : "Tampilkan"}</span>
            <ChevronDown
              className={`size-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {(!collapsible || open) && (
        <div className="mt-5 border-t border-stone-100 pt-5 dark:border-white/10">
          {children}
        </div>
      )}
    </section>
  );
}

export function AdminField({
  id,
  label,
  required = false,
  optional = false,
  helper,
  translating = false,
  counter,
  children,
}) {
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor={id}
            className="text-sm font-semibold text-stone-800 dark:text-slate-200"
          >
            {label}
          </label>
          {required && (
            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              Wajib
            </span>
          )}
          {optional && !required && (
            <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-stone-500 dark:bg-slate-800 dark:text-slate-400">
              Opsional
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {translating && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
              <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />
              Menerjemahkan...
            </span>
          )}
          {counter && (
            <span className="font-mono text-[11px] text-stone-400 dark:text-slate-500">
              {counter}
            </span>
          )}
        </div>
      </div>

      {children}

      {helper && (
        <p className="mt-1.5 text-xs leading-5 text-stone-500 dark:text-slate-400">
          {helper}
        </p>
      )}
    </div>
  );
}

export function AdminUploadDropzone({
  id,
  previewUrl,
  onChange,
  emptyTitle = "Klik untuk pilih gambar",
  emptyHint = "Format JPG, PNG, atau WebP · Maksimal 5MB",
  replaceHint = "Klik gambar di atas untuk mengganti file.",
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="group relative flex h-44 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-stone-300 bg-stone-50/70 transition hover:border-primary/60 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-primary/60"
      >
        {previewUrl ? (
          <>
            <img
              src={previewUrl}
              alt="Pratinjau gambar"
              className="h-full w-full object-contain p-2"
            />
            <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-stone-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm transition group-hover:bg-primary">
              Ganti gambar
            </span>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-4 text-center">
            <span className="mb-2.5 flex size-10 items-center justify-center rounded-xl bg-white text-stone-500 shadow-sm ring-1 ring-stone-200 transition group-hover:text-primary dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
              <CloudUpload className="size-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-stone-700 dark:text-slate-200">
              {emptyTitle}
            </p>
            <p className="mt-1 text-xs text-stone-500 dark:text-slate-400">
              {emptyHint}
            </p>
          </div>
        )}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onChange}
          className="hidden"
        />
      </label>
      {previewUrl && replaceHint && (
        <p className="mt-1.5 text-xs text-stone-500 dark:text-slate-400">
          {replaceHint}
        </p>
      )}
    </div>
  );
}

export function AdminToggleCard({ id, checked, onChange, title, description }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-stone-200 bg-stone-50/70 p-4 transition hover:border-stone-300 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-slate-600"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-0.5 size-4 rounded border-stone-300 text-primary focus:ring-primary"
      />
      <span className="min-w-0">
        <span className="block text-sm font-bold text-stone-900 dark:text-white">
          {title}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs leading-5 text-stone-500 dark:text-slate-400">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
