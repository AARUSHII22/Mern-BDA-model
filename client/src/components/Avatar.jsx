const BG_COLORS = [
  'bg-indigo-500',
  'bg-purple-500',
  'bg-blue-500',
  'bg-teal-500',
  'bg-green-500',
  'bg-orange-500',
];

const SIZE_CLASSES = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  const first = parts[0][0]  || '';
  const last  = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
};

const Avatar = ({ name = '', size = 'md', className = '' }) => {
  const initials  = getInitials(name);
  const colorIdx  = name ? name.charCodeAt(0) % 6 : 0;
  const bgColor   = BG_COLORS[colorIdx];
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`${sizeClass} ${bgColor} text-white rounded-full flex items-center justify-center font-medium flex-shrink-0 select-none ${className}`}
      title={name}
    >
      {initials}
    </div>
  );
};

export default Avatar;
