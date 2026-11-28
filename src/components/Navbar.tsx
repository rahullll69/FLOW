import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { signOutUser } from '../lib/flowService';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('flow_user') || 'null');

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Notes', href: '/library' },
    { label: 'Sample Paper', href: '/sample-paper' },
    { label: 'AI Tutor', href: '/tutor' },
    { label: 'Tests', href: '/quiz' },
    { label: 'Stats', href: '/stats' },
    { label: 'Leaderboard', href: '/leaderboard' },
    { label: 'Community', href: '/community' },
    { label: 'Upload', href: '/upload' },
  ];

  const handleLogout = async () => {
    await signOutUser();
    navigate('/login');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-10 py-4 pointer-events-none">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="pointer-events-auto font-display font-extrabold text-[26px] leading-none tracking-[-0.05em] text-[#0A0A0A] shrink-0"
        >
          Flow
        </Link>

        {/* Centered Glass Pill Links */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden lg:flex items-center gap-1 p-1.5 rounded-full flow-glass"
        >
          {navLinks.map((link) => {
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3.5 py-1.5 rounded-full text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0B0B0B] text-white'
                    : 'text-[#4B4B4B] hover:text-[#0A0A0A] hover:bg-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Pill */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                to="/stats"
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full flow-pill-glass text-[13px] font-medium"
              >
                {user.name?.split(' ')[0] || 'Student'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-9 h-9 rounded-full flow-pill-glass flex items-center justify-center p-0"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flow-pill text-[14px] py-2.5 px-5">
              Start free
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden w-9 h-9 rounded-full flow-pill-glass flex items-center justify-center p-0"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav className="pointer-events-auto lg:hidden mt-3 flow-glass p-3 flex flex-col gap-1 max-w-md ml-auto">
          {navLinks.map((link) => {
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? 'bg-[#0B0B0B] text-white' : 'text-[#4B4B4B] hover:text-[#0A0A0A] hover:bg-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
