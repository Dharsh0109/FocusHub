export default function Button({ children, variant = 'primary', loading, className = '', ...props }) {
  const variants = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };
  return (
    <button className={`${variants[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" /> : null}
      {children}
    </button>
  );
}
