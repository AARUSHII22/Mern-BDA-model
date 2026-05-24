const EmptyState = ({
  Icon,
  title    = 'Nothing here yet',
  subtitle = '',
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    {Icon && <Icon size={48} className="text-gray-300" strokeWidth={1.5} />}

    <p className="text-gray-700 font-medium mt-4">{title}</p>

    {subtitle && (
      <p className="text-gray-400 text-sm mt-1">{subtitle}</p>
    )}

    {actionLabel && onAction && (
      <button className="btn-primary mt-4" onClick={onAction}>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
