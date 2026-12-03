'use client';

import Link from 'next/link';
import { Github, Twitter, Linkedin, Mail, ArrowRight, Layers } from 'lucide-react';
import Logo from '@/components/ui/Logo';

export default function Footer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <footer className="w-full mt-auto shrink-0 border-t border-slate-200/80 pt-5 pb-2 px-1">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
          <span suppressHydrationWarning>
            &copy; {new Date().getFullYear()} Co Hub. All rights reserved.
          </span>
          <Link
            href="/contributors"
            className="text-[#0B1F44] font-semibold hover:text-[#2563EB] transition-colors hover:underline underline-offset-4"
          >
            Contributors
          </Link>
          <Link
            href="#"
            className="hover:text-[#0B1F44] transition-colors hover:underline underline-offset-4"
          >
            Privacy Policy
          </Link>
          <Link
            href="#"
            className="hover:text-[#0B1F44] transition-colors hover:underline underline-offset-4"
          >
            Terms of Service
          </Link>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full mt-auto shrink-0 relative bg-[var(--panel-bg)]/80 backdrop-blur-2xl border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm transition-all duration-300 group/footer">
      {/* Subtle top border accent */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-primary)]/40 to-transparent opacity-60 group-hover/footer:opacity-100 transition-opacity duration-500" />

      <div className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <Logo size={42} />
              <span className="text-[var(--text-primary)] font-extrabold font-display text-2xl tracking-tight">
                Co Hub
              </span>
            </Link>
            <p className="text-[var(--text-secondary)] text-sm max-w-md leading-relaxed pr-4">
              Launch campus initiatives, assemble multidisciplinary squads with AI skills compatibility, and build tomorrow&apos;s solutions together.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
                { icon: Github, href: 'https://github.com/Chathuka-Pehesara/Innovation-Collaboration-Hub-', label: 'GitHub' },
                { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-[var(--surface-elevated)]/70 border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] hover:text-white hover:bg-[var(--accent-primary)] hover:border-transparent transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Icon size={16} strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links / Platform */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[var(--text-primary)] font-mono font-semibold tracking-wider uppercase text-xs flex items-center gap-2">
              <Layers size={14} className="text-[var(--accent-primary)]" /> Platform
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {[
              { name: 'Dashboard', href: '/dashboard' },
              { name: 'Explore', href: '/explore' },
              { name: 'Innovators', href: '/students' },
              { name: 'Matching', href: '/match' },
              { name: 'Mentorship', href: '/messages' },
              { name: 'Leaderboard', href: '/leaderboard' },
              { name: 'Contributors', href: '/contributors' },
              { name: 'Settings', href: '/settings' },
            ].map((item) => (
              <li key={item.name}>
                <Link href={item.href} className="text-xs text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors duration-200 inline-flex items-center gap-1.5 font-medium">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Connect */}
        <div className="md:col-span-4 space-y-3">
          <h4 className="text-[var(--text-primary)] font-mono font-semibold tracking-wider uppercase text-xs flex items-center gap-2">
            <Mail size={14} className="text-[var(--accent-primary)]" /> Connect
          </h4>
          <div suppressHydrationWarning className="bg-[var(--surface-elevated)]/40 border border-[var(--border-color)] rounded-xl p-4 relative overflow-hidden group/form transition-colors duration-300 hover:border-[var(--accent-primary)]/40">
            <p className="text-xs text-[var(--text-secondary)] mb-3">Subscribe for hackathon updates and team requests.</p>
            <div className="flex gap-2" suppressHydrationWarning>
              <input suppressHydrationWarning type="email" placeholder="Your email address" className="bg-[var(--panel-bg)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs text-[var(--text-primary)] w-full focus:outline-none focus:border-[var(--accent-primary)] transition-colors placeholder:text-[var(--text-secondary)]/50" />
              <button suppressHydrationWarning className="bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white px-3 py-2 rounded-lg transition-all hover:scale-105 active:scale-95 shrink-0">
                <ArrowRight size={16} className="group-hover/form:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="pt-5 border-t border-[var(--border-color)] flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
        <div className="flex flex-wrap justify-center gap-5 text-xs text-[var(--text-secondary)] font-medium">
          <span suppressHydrationWarning>&copy; {new Date().getFullYear()} Co Hub. All rights reserved.</span>
          <Link href="/contributors" className="hover:text-[var(--text-primary)] transition-colors hover:underline underline-offset-4 text-[var(--accent-primary)] font-semibold">Contributors</Link>
          <Link href="#" className="hover:text-[var(--text-primary)] transition-colors hover:underline underline-offset-4">Privacy Policy</Link>
          <Link href="#" className="hover:text-[var(--text-primary)] transition-colors hover:underline underline-offset-4">Terms of Service</Link>
        </div>
      </div>
    </div>
  </footer>
  );
}

