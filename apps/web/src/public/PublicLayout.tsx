import { useState, type ReactNode } from 'react';
import { Download, Menu, ShieldCheck, X } from 'lucide-react';
import { Link, useRouter } from '../app/router';
import { LogoMark } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { seedContent } from '../data/content';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/download', label: 'Download' },
  { to: '/support', label: 'Support' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const isActive = (to: string) =>
    to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`);

  return (
    <div className="taj-atmosphere min-h-screen">
      {/* Floating glass navigation */}
      <header className="sticky top-3 z-40 px-3 pt-[env(safe-area-inset-top)] sm:px-5">
        <div className="glass mx-auto flex max-w-6xl items-center gap-1.5 rounded-full py-2 pr-2 pl-3 sm:gap-3 sm:pl-4">
          <Link to="/" className="flex items-center gap-2.5" aria-label="TAJ LABS home">
            <LogoMark size={40} />
            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-[0.14em] whitespace-nowrap text-taj-ink sm:tracking-[0.18em]">TAJ LABS</span>
              <span className="hidden text-[10px] font-medium tracking-wide text-taj-muted sm:block">
                Your Projects. One Ecosystem.
              </span>
            </span>
          </Link>

          <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Public">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive(item.to)
                    ? 'taj-gradient text-white shadow-[0_8px_20px_rgba(11, 94, 215,0.35)]'
                    : 'text-taj-muted hover:bg-white/70 hover:text-taj-ink'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 md:ml-0">
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-taj-muted transition hover:bg-white/70 hover:text-taj-ink sm:inline-flex"
            >
              <ShieldCheck size={16} /> Admin
            </Link>
            <ThemeToggle />
            <Link
              to="/download"
              className="taj-gradient inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_rgba(11,94,215,0.35)] transition hover:brightness-105 sm:px-4"
            >
              <Download size={16} /> <span className="hidden min-[420px]:inline">Get the app</span><span className="min-[420px]:hidden">App</span>
            </Link>
            <button
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full p-2 text-taj-muted hover:bg-white/70 md:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="glass mx-auto mt-2 max-w-6xl rounded-3xl p-2 md:hidden" aria-label="Mobile">
            {[...NAV, { to: '/admin', label: 'Admin Control Center' }].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`flex min-h-11 items-center rounded-2xl px-4 py-2.5 text-sm font-medium ${
                  isActive(item.to) ? 'bg-taj-lavender text-taj-violet' : 'text-taj-ink hover:bg-white/70'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <main>{children}</main>

      <footer className="px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5">
        <div className="glass mx-auto max-w-6xl rounded-[2rem] px-5 py-8 sm:px-10 sm:py-10">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-sm">
              <div className="flex items-center gap-2.5">
                <LogoMark size={40} />
                <span className="text-base font-bold tracking-[0.18em]">TAJ LABS</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-taj-muted">
                {seedContent.site.description}
              </p>
              <p className="mt-3 text-sm font-semibold text-taj-violet">
                Manage once. Publish everywhere.
              </p>
            </div>
            <nav className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-1 text-sm sm:gap-x-14 [&_a]:inline-flex [&_a]:min-h-10 [&_a]:min-w-0 [&_a]:items-center" aria-label="Footer">
              <span className="mb-1 font-semibold text-taj-ink">Explore</span>
              <span className="mb-1 font-semibold text-taj-ink">Legal &amp; help</span>
              <Link to="/projects" className="text-taj-muted hover:text-taj-violet">Projects</Link>
              <Link to="/privacy" className="text-taj-muted hover:text-taj-violet">Privacy Policy</Link>
              <Link to="/download" className="text-taj-muted hover:text-taj-violet">Download APK</Link>
              <Link to="/terms" className="text-taj-muted hover:text-taj-violet">Terms of Use</Link>
              <Link to="/project/taj-labs" className="text-taj-muted hover:text-taj-violet">TAJ LABS app</Link>
              <Link to="/support" className="text-taj-muted hover:text-taj-violet">Support</Link>
              <Link to="/admin" className="text-taj-muted hover:text-taj-violet">Admin Control Center</Link>
              <a
                href={`mailto:${seedContent.site.supportEmail}`}
                className="break-all text-taj-muted hover:text-taj-violet"
              >
                {seedContent.site.supportEmail}
              </a>
            </nav>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/70 pt-5 text-xs text-taj-muted">
            <span>© 2026 TAJ LABS · Built by {seedContent.site.owner}</span>
            <span>Your Projects. One Ecosystem.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
