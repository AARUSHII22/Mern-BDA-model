import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar  from './Navbar';

const Layout = () => {
  const [collapsed,   setCollapsed]   = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />

      {/* ── Mobile overlay (backdrop) ─────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Navbar ───────────────────────────────────────────────────────── */}
      <Navbar
        sidebarCollapsed={collapsed}
        onMenuToggle={() => setMobileOpen((o) => !o)}
      />

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main
        className="transition-all duration-300 pt-16 min-h-screen bg-gray-50 flex-1 overflow-auto"
        style={{
          marginLeft: typeof window !== 'undefined' && window.innerWidth < 768
            ? 0
            : collapsed ? '4rem' : '16rem',
        }}
      >
        <div className="p-6 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
