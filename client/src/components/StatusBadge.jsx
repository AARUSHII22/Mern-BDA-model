const colorMap = {
  new:       'bg-blue-100 text-blue-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  qualified: 'bg-purple-100 text-purple-700',
  proposal:  'bg-orange-100 text-orange-700',
  won:       'bg-green-100 text-green-700',
  lost:      'bg-red-100 text-red-700',
};

const dotColorMap = {
  new:       'bg-blue-500',
  contacted: 'bg-yellow-500',
  qualified: 'bg-purple-500',
  proposal:  'bg-orange-500',
  won:       'bg-green-500',
  lost:      'bg-red-500',
};

const StatusBadge = ({ status }) => {
  const color    = colorMap[status]    || 'bg-gray-100 text-gray-600';
  const dotColor = dotColorMap[status] || 'bg-gray-400';
  const label    = status ? status.charAt(0).toUpperCase() + status.slice(1) : '—';

  return (
    <span className={`badge ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColor}`} />
      {label}
    </span>
  );
};

export default StatusBadge;
