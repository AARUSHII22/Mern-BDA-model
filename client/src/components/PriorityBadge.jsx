import { ArrowUp, Minus, ArrowDown } from 'lucide-react';

const config = {
  high:   { className: 'bg-red-100 text-red-600',     Icon: ArrowUp   },
  medium: { className: 'bg-yellow-100 text-yellow-600', Icon: Minus    },
  low:    { className: 'bg-gray-100 text-gray-500',   Icon: ArrowDown  },
};

const PriorityBadge = ({ priority }) => {
  const { className, Icon } = config[priority] || config.medium;
  const label = priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Medium';

  return (
    <span className={`badge ${className}`}>
      <Icon size={11} strokeWidth={2.5} />
      {label}
    </span>
  );
};

export default PriorityBadge;
