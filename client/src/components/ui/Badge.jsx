const styles = {
  neutral: 'bg-secondary-100 text-secondary-700 border-secondary-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  primary: 'bg-primary-50 text-primary-700 border-primary-200',
};

function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[tone] || styles.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export default Badge;
