import { useLocation } from 'react-router-dom';
import { Menu, Search, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/leads':     'Leads',
  '/pipeline':  'Pipeline',
  '/deals':     'Deals',
  '/reports':   'Reports',
  '/team':      'Team Management',
};

const Navbar = ({ sidebarCollapsed, onMenuToggle }) => {
  const { pathname } = useLocation();
  const { user }     = useAuth();

  const title = PAGE_TITLES[pathname] || 'BDA Module';

  return (
    <header
      className={`fixed top-0 right-0 h-16 bg-white border-b border-gray-100 z-20
                  flex items-center justify-between px-6 transition-all duration-300
                  ${sidebarCollapsed ? 'left-16' : 'left-64'}`}
    >
      {/* ── Left: hamburger (mobile) + page title ─────────────────────── */}
      <div className="flex items-center gap-3">
        {/* Mobile menu toggle — visible only below md breakpoint */}
        <button
          onClick={onMenuToggle}
          className="md:hidden text-gray-500 hover:text-gray-800 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <h1 className="text-lg font-semibold text-gray-800">{title}</h1>
      </div>

      {/* ── Right: search + bell + user ───────────────────────────────── */}
      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
          <Search size={14} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent border-none text-sm text-gray-700
                       placeholder:text-gray-400 focus:outline-none
                       w-40 focus:w-56 transition-all duration-200"
          />
        </div>

        {/* Notification bell */}
        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <Bell size={18} className="text-gray-500" />
          {/* Unread dot */}
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full
                           text-white text-[10px] flex items-center justify-center
                           font-medium leading-none">
            3
          </span>
        </button>

        {/* User avatar + name */}
        <div className="flex items-center gap-2">
          <Avatar name={user?.name || ''} size="sm" />
          <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[120px] truncate">
            {user?.name}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
