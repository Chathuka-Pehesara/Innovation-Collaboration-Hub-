'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bell, ChevronDown, User, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '@/lib/authStore';
import { useNotificationStore } from '@/lib/store/notificationStore';

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && user?.id) {
      fetchNotifications(user.id);
    }
  }, [mounted, user?.id, fetchNotifications]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      router.push(`/explore?search=${encodeURIComponent(q)}`);
    } else {
      router.push('/explore');
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    router.push('/login');
  };

  const currentUser = mounted ? user : null;

  return (
    <header className="w-full px-6 md:px-8 pt-5 pb-2 flex items-center justify-between gap-4 relative z-30">
      {/* Search Pill */}
      <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
        <Search
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0B1F44]/70 pointer-events-none"
        />
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search projects, people, or skills..."
          className="w-full pl-11 pr-20 py-2.5 rounded-full bg-white border border-slate-200/80 text-sm text-[#0B1F44] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 shadow-xs transition-all"
        />
        <kbd className="hidden sm:inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium text-slate-500 bg-slate-100/90 border border-slate-200/80 rounded-lg absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          Ctrl + K
        </kbd>
      </form>

      {/* Right Actions: Clean Bell + Avatar Dropdown */}
      <div className="flex items-center gap-4 shrink-0">
        {currentUser ? (
          <>
            <Link
              href="/notifications"
              title="Notifications"
              className="relative p-2 rounded-full text-[#0B1F44] hover:bg-white/70 transition-colors"
            >
              <Bell size={20} strokeWidth={1.9} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-[#F4F7FB]" />
              )}
            </Link>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-white/70 transition-colors cursor-pointer"
                aria-expanded={menuOpen}
                aria-label="User menu"
              >
                <div className="w-9 h-9 rounded-full bg-[#0B1F44] text-white flex items-center justify-center font-bold text-xs shadow-xs border-2 border-white">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <ChevronDown
                  size={16}
                  className={`text-[#0B1F44] transition-transform duration-200 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200/90 shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-bold text-[#0B1F44] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {currentUser.specialization || currentUser.email}
                    </p>
                  </div>

                  <Link
                    href={`/profile/${currentUser.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#0B1F44] hover:bg-[#F4F7FB] transition-colors"
                  >
                    <User size={15} className="text-[#2563EB]" />
                    <span>My Profile</span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#0B1F44] hover:bg-[#F4F7FB] transition-colors"
                  >
                    <Settings size={15} className="text-[#2563EB]" />
                    <span>Settings</span>
                  </Link>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
                  >
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#0B1F44] hover:text-[#2563EB] transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-full bg-[#0B1F44] hover:bg-[#16336B] !text-white text-sm font-semibold transition-colors"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
