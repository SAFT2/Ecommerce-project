import LoadingSpinner from './LoadingSpinner';

function PrimaryButton({ children, className = '', loading = false, disabled = false, type = 'button', ...props }) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 ease-smooth hover:scale-[1.02] hover:bg-primary-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {loading ? <LoadingSpinner size="sm" className="text-white" /> : null}
      <span className="inline-flex items-center gap-2 whitespace-nowrap">{children}</span>
    </button>
  );
}

export default PrimaryButton;
