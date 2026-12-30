const IDCard = () => (
  <article
    style={{ borderColor: 'var(--border-subtle)' }}
    className="mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl border bg-white text-slate-900 shadow-sm"
  >
    <div className="h-1.5 bg-[#0891B2]" aria-hidden="true" />

    <header className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
      <span className="font-display text-lg font-bold tracking-tight text-slate-900">
        Rafie<span className="text-[#0891B2]">.</span>
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Jakarta, ID
      </span>
    </header>

    <div className="p-5 text-left">
      <div className="aspect-[7/6] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        <img
          src="/images/profile.webp"
          alt="Rafie Rojagat Bachri"
          loading="lazy"
          className="h-full w-full object-cover object-[center_28%]"
        />
      </div>

      <h3 className="mt-4 font-display text-xl font-bold leading-snug text-slate-900">
        Rafie Rojagat Bachri
      </h3>
      <p className="mt-1 text-sm font-medium text-slate-600">
        Android · Web · AI Developer
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3.5 text-xs">
        <span className="font-mono font-semibold text-slate-900">rafierb.me</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
          <span className="size-2 rounded-full bg-emerald-600" aria-hidden="true" />
          Open to work
        </span>
      </div>
    </div>
  </article>
);

export default IDCard;
