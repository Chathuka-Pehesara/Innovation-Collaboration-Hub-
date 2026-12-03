'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import {
  LayoutDashboard,
  Compass,
  Users,
  Sparkles,
  MessageSquare,
  Trophy,
  Settings,
  ShieldAlert,
  Star,
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '@/lib/authStore';
import { useNotificationStore } from '@/lib/store/notificationStore';

export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const [mounted, setMounted] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      if (window.innerWidth < 1024) setIsCollapsed(true);
      else setIsCollapsed(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const currentUser = mounted ? user : null;

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Explore Projects', href: '/explore', icon: Compass },
    { name: 'Find Students', href: '/students', icon: Users },
    { name: 'Team Matching', href: '/match', icon: Sparkles, badge: unreadCount > 0 ? unreadCount : undefined },
    { name: 'Chat / Mentors', href: '/messages', icon: MessageSquare },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Contributors', href: '/contributors', icon: Star },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  if (currentUser?.role === 'admin') {
    navItems.push({ name: 'Admin Dashboard', href: '/admin', icon: ShieldAlert });
    navItems.push({ name: 'Network Status', href: '/status', icon: Activity });
  }

  return (
    <aside
      className={`${
        isCollapsed ? 'w-[84px]' : 'w-64'
      } bg-[#081632] text-white border-r border-[#142850] flex flex-col justify-between shrink-0 shadow-[4px_0_24px_rgba(8,22,50,0.18)] relative z-20 transition-all duration-300 ease-in-out`}
    >
      {/* Subtle top radial glow */}
      <div className="absolute top-0 left-0 right-0 h-36 bg-gradient-to-b from-[#2563EB]/15 to-transparent pointer-events-none" />

      <div className="flex flex-col relative z-10 h-full">
        {/* Logo Section */}
        <div
          className={`px-5 py-6 flex items-center ${
            isCollapsed ? 'justify-center px-3' : 'justify-between'
          }`}
        >
          <Link
            href="/dashboard"
            className="flex items-center gap-3 group transition-transform hover:scale-[1.02]"
          >
            <Logo
              size={isCollapsed ? 34 : 38}
              animate={false}
              className="rounded-xl overflow-hidden shadow-sm shrink-0"
            />
            {!isCollapsed && (
              <span className="!text-white font-extrabold text-xl tracking-tight font-display">
                Co Hub
              </span>
            )}
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="px-3.5 py-2 space-y-1 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                title={isCollapsed ? item.name : undefined}
                className={`flex items-center ${
                  isCollapsed ? 'justify-center p-3' : 'px-3.5 py-2.5'
                } rounded-xl text-[13.5px] font-medium transition-all duration-200 relative group ${
                  isActive
                    ? 'bg-[#173063] !text-white font-semibold shadow-sm border border-white/10'
                    : 'text-slate-300 hover:!text-white hover:bg-white/[0.06] border border-transparent'
                }`}
              >
                <div
                  className={`flex items-center ${
                    isCollapsed ? 'justify-center' : 'gap-3 w-full'
                  }`}
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.25 : 1.85}
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`}
                  />

                  {!isCollapsed && (
                    <>
                      <span className="truncate">{item.name}</span>
                      {item.badge !== undefined && (
                        <span className="ml-auto px-2 py-0.5 text-[11px] font-bold rounded-full bg-[#2563EB] text-white">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Promo Card + Collapse + Status */}
        <div className="p-3.5 space-y-3 relative z-10">
          {!isCollapsed && (
            <Link
              href="/projects/new"
              className="block relative rounded-2xl overflow-hidden border border-white/10 bg-[#0F244D] p-4 group hover:border-[#3B82F6]/50 transition-all shadow-md"
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-25 group-hover:opacity-35 transition-opacity"
                style={{ backgroundImage: "url('/auth-bg.jpg')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081632] via-[#081632]/75 to-transparent" />
              <div className="relative z-10 space-y-2.5">
                <p className="text-xs font-bold leading-snug !text-white">
                  Build. Collaborate.
                  <br />
                  Innovate.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-blue-200">
                    Launch an Idea
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white/15 group-hover:bg-[#2563EB] flex items-center justify-center text-white transition-colors">
                    <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="border-t border-white/10 pt-2.5 flex items-center justify-between gap-2">
            {!isCollapsed && (
              <div className="flex items-center gap-2 px-1" title="System Online">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="font-mono text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  Co Hub v1.0
                </span>
              </div>
            )}

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className={`${
                isCollapsed ? 'w-full justify-center' : ''
              } flex items-center p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer`}
            >
              {isCollapsed ? (
                <PanelLeftOpen size={15} />
              ) : (
                <PanelLeftClose size={15} />
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
