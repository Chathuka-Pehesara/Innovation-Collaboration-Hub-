'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { getProfile, searchStudents, Profile, Student } from '@/lib/api/profileApi';
import { useAuthStore } from '@/lib/authStore';
import { useNotificationStore } from '@/lib/store/notificationStore';
import {
  Shield,
  Compass,
  Sparkles,
  Users,
  MessageSquare,
  Trophy,
  ArrowRight,
  FolderGit2,
  Plus,
  Rocket,
  Crown,
  Bell,
  Activity,
  Brain,
} from 'lucide-react';

interface ProjectMemberUser {
  id: string;
  name: string;
  avatarUrl?: string | null;
}

interface DashboardProject {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  status: string;
  teamSize: number;
  category?: { name: string } | null;
  owner?: ProjectMemberUser | null;
  team?: {
    members?: Array<{ user: ProjectMemberUser }>;
  } | null;
}

function getJoinedMembers(project: DashboardProject): ProjectMemberUser[] {
  const teamMembers = project.team?.members?.map((m) => m.user).filter(Boolean) || [];
  if (project.owner) {
    return [project.owner, ...teamMembers.filter((m) => m.id !== project.owner!.id)];
  }
  return teamMembers;
}

const PROJECT_COVERS = [
  '/project-cover-1.jpg',
  '/project-cover-2.jpg',
  '/project-cover-3.jpg',
];

function formatProjectStatus(status: string): { label: string; isOpen: boolean } {
  const normalized = (status || 'open').toLowerCase();
  const isOpen = normalized === 'open' || normalized === 'active' || normalized === 'recruiting';
  const label = normalized
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { label, isOpen };
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function formatMonthDay(dateStr?: string) {
  if (!dateStr) return { month: 'NOW', day: '--' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { month: 'NOW', day: '--' };
  return {
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
  };
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { notifications, unreadCount } = useNotificationStore();
  const isAdmin = user?.role === 'admin';

  const [greeting, setGreeting] = useState('Welcome back');
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [totalProjects, setTotalProjects] = useState<number>(0);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [topStudents, setTopStudents] = useState<Student[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  useEffect(() => {
    setGreeting(getGreeting());
  }, []);

  useEffect(() => {
    let active = true;

    const loadDashboardData = async () => {
      try {
        setLoadingProjects(true);
        const { data } = await api.get('/projects', {
          params: { page: 1, limit: 3 },
        });
        if (active) {
          setProjects(Array.isArray(data?.data) ? data.data : []);
          setTotalProjects(typeof data?.meta?.total === 'number' ? data.meta.total : (Array.isArray(data?.data) ? data.data.length : 0));
        }
      } catch (err) {
        console.error('Failed to load dashboard projects:', err);
      } finally {
        if (active) setLoadingProjects(false);
      }

      try {
        setLoadingLeaderboard(true);
        const res = await searchStudents(undefined, undefined, 1, 50);
        if (active) {
          const sorted = [...(res.students || [])]
            .filter((s) => {
              const name = (s.name || '').toLowerCase();
              const spec = (s.specialization || '').toLowerCase();
              return (
                !name.includes('super admin') &&
                !name.includes('system administration') &&
                !spec.includes('super admin')
              );
            })
            .sort((a, b) => (b.xp || 0) - (a.xp || 0))
            .slice(0, 3);
          setTopStudents(sorted);
        }
      } catch (err) {
        console.error('Failed to load leaderboard students:', err);
      } finally {
        if (active) setLoadingLeaderboard(false);
      }
    };

    loadDashboardData();

    if (user?.id) {
      getProfile(user.id)
        .then((p) => {
          if (active) setProfile(p);
        })
        .catch((err) => {
          console.error('Failed to load user profile:', err);
        });
    }

    return () => {
      active = false;
    };
  }, [user?.id]);

  const firstName = user?.name?.split(' ')[0] || 'Innovator';
  const recentNotifications = notifications.slice(0, 2);

  const quickCards: Array<{
    title: string;
    subtitle: string;
    href: string;
    icon: typeof Compass;
    featured: boolean;
    badge?: number;
  }> = [
    {
      title: 'Explore Projects',
      subtitle: 'Discover exciting ideas',
      href: '/explore',
      icon: Compass,
      featured: false,
    },
    {
      title: 'Find Students',
      subtitle: 'Connect with peers',
      href: '/students',
      icon: Users,
      featured: false,
    },
    {
      title: 'Team Matching',
      subtitle: 'Let AI find your team',
      href: '/match',
      icon: Sparkles,
      featured: false,
    },
    {
      title: 'Chat / Mentors',
      subtitle: 'Get expert guidance',
      href: '/messages',
      icon: MessageSquare,
      featured: false,
    },
    {
      title: 'Leaderboard',
      subtitle: 'See top contributors',
      href: '/leaderboard',
      icon: Trophy,
      featured: false,
    },
  ];

  return (
    <div className="space-y-7 max-w-[1440px] mx-auto">
      {/* Hero Banner + Overlapping 5 Quick Cards */}
      <div>
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-[#DBEAFE]/80 border border-slate-200/80 px-7 pt-8 pb-16 md:px-10 md:pt-10 md:pb-20 shadow-xs">
          {/* Campus Backdrop */}
          <div
            className="hidden md:block absolute inset-y-0 right-0 w-[55%] bg-cover bg-center opacity-35 pointer-events-none"
            style={{
              backgroundImage: "url('/auth-bg.jpg')",
              maskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 35%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.9) 35%, transparent 100%)',
            }}
          />

          {/* Subtle Co Hub Accent Arc */}
          <div className="hidden lg:block absolute -top-24 right-24 w-80 h-80 rounded-full bg-[#2563EB]/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-blue-200/80 text-[11px] font-bold uppercase tracking-wider text-[#2563EB] shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
              Co Hub Workspace
            </span>
            <h1 className="text-3xl md:text-[2.5rem] font-extrabold text-[#0B1F44] tracking-tight leading-[1.12] font-display">
              {greeting},
              <br />
              <span>{firstName}!</span>
            </h1>
            <p className="text-slate-600 text-sm md:text-[15px] leading-relaxed max-w-md">
              Find your team, explore ideas, and build something amazing together.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1F44] hover:bg-[#16336B] !text-white text-sm font-semibold shadow-sm transition-all"
              >
                <span>Explore Projects</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/90 hover:bg-white text-[#0B1F44] border border-slate-200 text-sm font-semibold shadow-2xs transition-all"
              >
                <Plus size={15} />
                <span>New Project</span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] !text-white text-sm font-semibold shadow-sm transition-all"
                >
                  <Shield size={15} />
                  <span>Admin Portal</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Overlapping 5-Card Quick Navigation Row (Uniform White Style) */}
        <section className="-mt-10 relative z-20 px-2 md:px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="group rounded-2xl p-4 bg-white border border-slate-200/80 hover:border-[#2563EB]/45 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#0B1F44] group-hover:bg-[#0B1F44] group-hover:text-white flex items-center justify-center transition-colors">
                    <Icon size={18} />
                  </div>
                  {card.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[11px] font-bold">
                      {card.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-bold text-[#0B1F44]">{card.title}</h3>
                    <p className="text-[11.5px] text-slate-500 mt-0.5">{card.subtitle}</p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      </div>

      {/* Main Content Grid: Featured Projects (Left 2/3) + Recent Updates & Leaderboard (Right 1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Featured Projects */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-4 px-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                <Rocket size={17} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0B1F44]">Featured Projects</h2>
                <p className="text-xs text-slate-500">
                  Explore innovative projects on Co Hub and join the journey.
                </p>
              </div>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#0B1F44] transition-colors shrink-0"
            >
              <span>View All Projects</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {loadingProjects ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-64 rounded-2xl bg-white border border-slate-200/70 animate-pulse"
                />
              ))}
            </div>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {projects.map((project, idx) => {
                const { label: statusLabel, isOpen } = formatProjectStatus(project.status);
                const joinedMembers = getJoinedMembers(project);
                const visibleMembers = joinedMembers.slice(0, 4);
                const coverSrc = project.imageUrl || PROJECT_COVERS[idx % PROJECT_COVERS.length];
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group rounded-2xl bg-white border border-slate-200/80 hover:border-[#2563EB]/40 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Cover Image + Floating Status Pill */}
                      <div className="relative h-32 w-full overflow-hidden bg-[#081632]">
                        <img
                          src={coverSrc}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span
                          className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-xs backdrop-blur-xs ${
                            isOpen
                              ? 'bg-emerald-50/95 text-emerald-700'
                              : 'bg-amber-50/95 text-amber-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isOpen ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          {statusLabel}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <div className="p-4 space-y-1.5">
                        <h3 className="text-[15.5px] font-bold text-[#0B1F44] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
                          {project.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer: Only Real Joined Members + Count + Circular Arrow */}
                    <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="flex -space-x-1.5 shrink-0">
                          {visibleMembers.map((member, aIdx) => {
                            const bgColors = [
                              'bg-[#0B1F44]',
                              'bg-[#1D4ED8]',
                              'bg-[#0F295C]',
                              'bg-[#2563EB]',
                            ];
                            return member.avatarUrl ? (
                              <img
                                key={member.id}
                                src={member.avatarUrl}
                                alt={member.name}
                                title={member.name}
                                className="w-6 h-6 rounded-full object-cover border-2 border-white shrink-0"
                              />
                            ) : (
                              <span
                                key={member.id}
                                title={member.name}
                                className={`w-6 h-6 rounded-full ${
                                  bgColors[aIdx % bgColors.length]
                                } text-white text-[10px] font-bold flex items-center justify-center border-2 border-white shrink-0`}
                              >
                                {member.name.charAt(0).toUpperCase()}
                              </span>
                            );
                          })}
                        </div>
                        <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                          {joinedMembers.length}/{project.teamSize} joined
                        </span>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#2563EB] group-hover:bg-[#0B1F44] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0B1F44]">No projects posted yet</p>
              <p className="text-xs text-slate-500">
                Launch the first project on Co Hub to start building your team.
              </p>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1F44] !text-white text-xs font-semibold hover:bg-[#16336B] transition-colors"
              >
                <Plus size={14} />
                <span>Create Project</span>
              </Link>
            </div>
          )}
        </section>

        {/* Right: Recent Updates (Real Notifications) + Leaderboard (Real Top Students) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Recent Updates Card */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
                  <Bell size={15} />
                </div>
                <h2 className="text-base font-bold text-[#0B1F44]">Recent Updates</h2>
              </div>
              <Link
                href="/notifications"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#0B1F44] transition-colors"
              >
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {recentNotifications.length > 0 ? (
              <div className="space-y-3">
                {recentNotifications.map((notif) => {
                  const { month, day } = formatMonthDay(notif.createdAt);
                  return (
                    <Link
                      key={notif.id}
                      href="/notifications"
                      className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF]/60 border border-slate-200/70 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-slate-400 leading-none">
                          {month}
                        </span>
                        <span className="text-sm font-extrabold text-[#0B1F44] leading-tight">
                          {day}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#0B1F44] truncate">
                          {notif.title || 'Platform Update'}
                        </p>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {notif.message}
                        </p>
                      </div>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-4 text-center space-y-1.5">
                <p className="text-xs font-semibold text-[#0B1F44]">You&apos;re all caught up</p>
                <p className="text-[11px] text-slate-500">
                  Team requests and project notifications will appear here.
                </p>
              </div>
            )}
          </section>

          {/* Dark-Navy Leaderboard Card (Real Students Sorted by XP) */}
          <section className="rounded-2xl bg-[#081632] text-white p-5 shadow-md border border-[#142850] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center">
                  <Crown size={15} />
                </div>
                <h2 className="text-base font-bold !text-white">Leaderboard</h2>
              </div>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-white transition-colors"
              >
                <span>View All</span>
                <ArrowRight size={13} />
              </Link>
            </div>

            {loadingLeaderboard ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-10 rounded-xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : topStudents.length > 0 ? (
              <div className="space-y-2.5">
                {topStudents.map((student, idx) => (
                  <Link
                    key={student.id}
                    href={`/profile/${student.id}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-xs font-bold w-5 text-center shrink-0 ${
                          idx === 0
                            ? 'text-amber-400'
                            : idx === 1
                            ? 'text-slate-300'
                            : 'text-amber-600'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      {student.avatarUrl ? (
                        <img
                          src={student.avatarUrl}
                          alt={student.name}
                          className="w-7 h-7 rounded-full object-cover border border-white/20 shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-[#173063] border border-white/15 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span className="text-xs font-semibold !text-white truncate">
                        {student.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-blue-200 shrink-0">
                      {(student.xp || 0).toLocaleString()} pts
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-300">
                No ranked innovators found yet.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* Bottom "Your Activity" Strip (100% Real Data) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 px-6 py-4 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Activity size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0B1F44]">Your Activity</h3>
            <p className="text-xs text-slate-500">
              Stay on track with your contributions.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 md:gap-10">
          <div className="flex items-center gap-2.5">
            <Rocket size={18} className="text-[#2563EB]" />
            <div>
              <p className="text-lg font-extrabold text-[#0B1F44] leading-none">
                {totalProjects}
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">Projects</p>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <Brain size={18} className="text-[#2563EB]" />
            <div>
              <p className="text-lg font-extrabold text-[#0B1F44] leading-none">
                {profile?.skills?.length ?? 0}
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">Skills</p>
            </div>
          </div>

          <div className="h-8 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <Trophy size={18} className="text-[#2563EB]" />
            <div>
              <p className="text-lg font-extrabold text-[#0B1F44] leading-none">
                {profile?.xp ?? 0}
              </p>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                XP (Lvl {profile?.level ?? 1})
              </p>
            </div>
          </div>
        </div>

        {/* Subtle Sparkline */}
        <svg
          className="hidden xl:block w-36 h-10 text-[#2563EB]"
          viewBox="0 0 140 40"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 34 C 24 34, 34 24, 52 26 C 70 28, 82 14, 102 16 C 116 18, 124 8, 134 6"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="134" cy="6" r="3.5" fill="currentColor" />
        </svg>
      </section>
    </div>
  );
}
