const SpotlightCard = ({ children, className = "" }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-stone-200/90 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-stone-900/30 hover:shadow-[0_14px_30px_-20px_rgba(11,14,20,0.28)] dark:border-white/10 dark:bg-darkLight dark:hover:border-white/25 dark:hover:shadow-[0_16px_34px_-18px_rgba(0,0,0,0.65)] ${className}`}
    >
      {children}
    </div>
  );
};

export default SpotlightCard;
