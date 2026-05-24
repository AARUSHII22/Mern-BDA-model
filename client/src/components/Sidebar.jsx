import { NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
  Columns,
  Handshake,
  BarChart2,
  UserCog,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

const BASE_NAV = [
  { path: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { path: '/leads',     label: 'Leads',     Icon: Users            },
  { path: '/pipeline',  label: 'Pipeline',  Icon: Columns          },
  { path: '/deals',     label: 'Deals',     Icon: Handshake        },
];

const ADMIN_NAV = [
  { path: '/reports', label: 'Reports', Icon: BarChart2 },
  { path: '/team',    label: 'Team',    Icon: UserCog   },
];

const Sidebar = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();

  const navItems = user?.role === 'admin'
    ? [...BASE_NAV, ...ADMIN_NAV]
    : BASE_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div
      className={`fixed left-0 top-0 h-screen bg-gray-900 z-30 flex flex-col transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* ── Top: Brand + Toggle ───────────────────────────────────────────── */}
      <div className="p-4 flex items-center justify-between border-b border-gray-800 flex-shrink-0">
        {collapsed ? (
          /* Collapsed: just the icon, centred */
          <div className="mx-auto bg-indigo-600 rounded-lg p-1.5 flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
        ) : (
          /* Expanded: icon + name */
          <div className="flex items-center min-w-0">
            <div className="bg-indigo-600 rounded-lg p-1.5 flex-shrink-0">
              <Building2 size={18} className="text-white" />
            </div>
            <span className="text-white font-semibold ml-2 truncate">BDA Module</span>
          </div>
        )}

        {/* Toggle button — hidden when collapsed to keep icon centred */}
        <button
          onClick={onToggle}
          className={`text-gray-400 hover:text-white transition-colors flex-shrink-0 ${
            collapsed ? 'hidden' : 'ml-2'
          }`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>

        {/* When collapsed, show toggle below the icon row */}
        {collapsed && (
          <button
            onClick={onToggle}
            className="absolute -right-3 top-5 bg-gray-800 border border-gray-700 rounded-full p-0.5 text-gray-400 hover:text-white transition-colors"
            aria-label="Expand sidebar"
          >
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      {/* ── Nav ───────────────────────────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            {collapsed ? (
              /* Collapsed: icon with hover tooltip */
              <div className="relative group flex items-center justify-center w-full">
                <Icon size={18} className="flex-shrink-0" />
                {/* Tooltip */}
                <span className="absolute left-full ml-2 bg-gray-800 text-white text-xs px-2 py-1 rounded invisible group-hover:visible whitespace-nowrap pointer-events-none z-50 shadow-lg">
                  {label}
                </span>
              </div>
            ) : (
              /* Expanded: icon + label */
              <>
                <Icon size={18} className="flex-shrink-0" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Bottom: User info + Logout ────────────────────────────────────── */}
      <div className="p-3 border-t border-gray-800 space-y-2 flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-3 px-1 py-1">
            <Avatar name={user?.name || ''} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <span className="inline-block bg-indigo-900 text-indigo-300 text-xs px-2 py-0.5 rounded capitalize">
                {user?.role}
              </span>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className={`sidebar-link w-full text-gray-400 hover:text-red-400 hover:bg-red-950 ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Logout"
        >
          {collapsed ? (
            <div className="relative group flex items-center justify-center w-full">
              <LogOut size={18} className="flex-shrink-0" />
              <span className="absolute left-full ml-2 bg-gray-800 text-white text-xs px-2 py-1 rounded invisible group-hover:visible whitespace-nowrap pointer-events-none z-50 shadow-lg">
                Logout
              </span>
            </div>
          ) : (
            <>
              <LogOut size={18} className="flex-shrink-0" />
              <span>Logout</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
