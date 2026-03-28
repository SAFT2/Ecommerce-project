function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClass =
    size === 'sm'
      ? 'h-4 w-4 border-2'
      : size === 'lg'
        ? 'h-8 w-8 border-[3px]'
        : 'h-6 w-6 border-2';

  return (
    <span
      className={`${sizeClass} inline-block animate-spin rounded-full border-current border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

export default LoadingSpinner;
