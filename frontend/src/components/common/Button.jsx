export default function Button({ children, variant = 'primary', loading, className = '', ...props }) {
  const variants = {
    primary: 'btn-primary',
    butter:  'btn-butter',
    ghost:   'btn-ghost',
    danger:  'btn-danger',
  };
  return (
    <button
      className={`${variants[variant] ?? 'btn-primary'} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && (
        <span className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}
