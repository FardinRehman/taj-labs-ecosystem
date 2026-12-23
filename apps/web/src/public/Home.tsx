import { motion } from 'framer-motion';
import {
  ArrowRight, Bell, Compass, Download, FolderKanban, Heart, LayoutDashboard,
  Megaphone, MonitorSmartphone, RefreshCw, ShieldCheck, Sparkles,
} from 'lucide-react';
import { Link, useDocumentTitle } from '../app/router';
import { images } from '../assets/images';
import { APK_VERSION } from '../data/content';
import { useAdminStore } from '../hooks/useAdminStore';
import { ApkDownloadButton, ApkStatusNote, PhoneFrame, PreviewBadge, SectionHeading, SmartImg } from './shared';

const FEATURES = [
  {
    icon: Compass,
    title: 'Discover & explore',
    body: 'Browse published projects by category and technology, with screenshots, releases and announcements in one place.',
  },
  {
    icon: Download,
    title: 'Direct downloads',
    body: 'Install Android builds straight from the ecosystem — clear version, package and install steps, no guesswork.',
  },
  {
    icon: Heart,
    title: 'Favorites & collections',
    body: 'Save the projects you follow into favorites and collections, stored locally on your device. No login required.',
  },
  {
    icon: Bell,
    title: 'Releases & announcements',
    body: 'Follow new versions and ecosystem news as they are published from the Admin Control Center.',
  },
  {
    icon: LayoutDashboard,
    title: 'Admin Control Center',
    body: 'One premium dashboard to manage projects, releases, media, categories, technologies, feedback and settings.',
  },
  {
    icon: RefreshCw,
    title: 'One shared content model',
    body: 'Mobile app, website and admin read the same content. Manage once — publish everywhere, no new APK needed for content.',
  },
];

export function Home() {
  useDocumentTitle('TAJ LABS — Your Projects. One Ecosystem.');
  const { state } = useAdminStore();
  const published = state.projects.filter((p) => p.status === 'published');
  const announcement = state.announcements.find((a) => a.status === 'published');

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-12 pb-16 sm:pt-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(720px 420px at 82% 8%, rgba(18, 150, 232,0.35), transparent 60%), radial-gradient(640px 420px at 8% 30%, rgba(11, 94, 215,0.22), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="glass-soft inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-taj-violet">
              <Sparkles size={14} /> Android app · Website · Admin Control Center
            </span>
            <h1 className="mt-5 text-4xl leading-[1.05] font-bold tracking-tight text-taj-ink sm:text-6xl">
              Your Projects.
              <span className="taj-gradient-text block">One Ecosystem.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-taj-muted sm:text-lg">
              TAJ LABS is Fardin Rehman&apos;s personal developer ecosystem: discover, explore,
              download and follow his software projects from one Android app, this website and a
              single Admin Control Center — all sharing the same content.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <ApkDownloadButton />
              <Link
                to="/projects"
                className="glass-soft inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-taj-ink transition hover:bg-white"
              >
                Explore projects <ArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-4">
              <ApkStatusNote />
            </div>
            {announcement && (
              <div className="glass-soft mt-7 flex max-w-xl gap-3 rounded-3xl p-4">
                <span className="taj-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white">
                  <Megaphone size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-taj-ink">{announcement.title}</p>
                  <p className="mt-0.5 text-sm text-taj-muted">{announcement.description}</p>
                </div>
              </div>
            )}
          </motion.div>

          <div className="relative mx-auto flex w-full max-w-lg items-end justify-center">
            <motion.div
              initial={{ opacity: 0, y: 26, rotate: -5 }}
              animate={{ opacity: 1, y: 0, rotate: -5 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="z-0 -mr-10 hidden w-44 sm:block lg:w-52"
            >
              <PhoneFrame image={images.brandExplore} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="taj-float z-10 w-48 min-[420px]:w-56 sm:w-64 lg:w-72"
            >
              <PhoneFrame image={images.brandHome} eager />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 26, rotate: 5 }}
              animate={{ opacity: 1, y: 0, rotate: 5 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="z-0 -ml-10 hidden w-44 sm:block lg:w-52"
            >
              <PhoneFrame image={images.brandProject} />
            </motion.div>
          </div>
        </div>
        <p className="relative mt-8 text-center">
          <PreviewBadge>TAJ LABS — Build • Explore • Innovate</PreviewBadge>
        </p>
      </section>

      {/* Features */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="The ecosystem"
            title="Everything connected, nothing duplicated"
            body="A light liquid-glass identity across mobile, web and admin — soft white and icy-blue surfaces, logo-blue accents, and the official TL mark throughout."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="glass rounded-[1.75rem] p-6">
                <span className="taj-gradient mb-4 flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-[0_10px_22px_rgba(11, 94, 215,0.35)]">
                  <f.icon size={20} />
                </span>
                <h3 className="font-semibold text-taj-ink">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project showcase (published only, from the shared store) */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Projects"
            title="Published in TAJ LABS"
            body="Only published projects appear here — exactly what the Android app shows. New projects appear the moment they are published in the Admin Control Center."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {[...published].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 4).map((p) => (
              <article key={p.id} className="glass overflow-hidden rounded-[2rem]">
                <div className="relative">
                  {p.thumbnailUrl ? (
                    <img src={p.thumbnailUrl} alt={`${p.name} cover`} className="h-56 w-full object-cover" loading="lazy" />
                  ) : (
                    <SmartImg image={images.brandEcosystem} className="h-56 w-full object-cover object-top" />
                  )}
                  <span className="glass-soft absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold text-taj-violet">
                    {p.latestVersion ? `v${p.latestVersion} · ` : ''}{p.supportedPlatforms.join(' · ')}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-taj-ink">{p.name}</h3>
                  <p className="mt-1 text-sm font-medium text-taj-violet">{p.shortDescription}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-taj-muted">
                    {p.fullDescription}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to={`/project/${p.slug}`}
                      className="taj-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(11, 94, 215,0.35)] hover:brightness-105"
                    >
                      View project <ArrowRight size={15} />
                    </Link>
                    {p.slug === 'taj-labs' ? (
                      <Link
                        to="/download"
                        className="glass-soft inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-taj-ink hover:bg-white"
                      >
                        <Download size={15} /> Download
                      </Link>
                    ) : p.githubUrl ? (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="glass-soft inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-taj-ink hover:bg-white"
                      >
                        GitHub
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
            <article className="glass-soft flex flex-col items-start justify-center rounded-[2rem] p-8">
              <span className="taj-gradient mb-4 flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                <FolderKanban size={20} />
              </span>
              <h3 className="text-lg font-bold text-taj-ink">Every GitHub project, in one catalogue</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">
                All {published.length} published projects — Fardin&apos;s full public GitHub
                catalogue — are listed here and in the Android app, each with its real
                repository link. Nothing is padded with invented apps, metrics or download
                counts.
              </p>
              <Link to="/projects" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-taj-violet hover:underline">
                Browse all projects <ArrowRight size={15} />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* How it connects */}
      <section className="px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Manage once. Publish everywhere."
            title="How the ecosystem connects"
            body="One shared content model feeds every surface. Edit once in the Admin Control Center; the website and Android app present the same published content."
          />
          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-3">
            {[
              {
                icon: LayoutDashboard,
                title: '1 · Admin Control Center',
                body: 'Projects, releases, media, categories, technologies, announcements and feedback are managed in one dashboard.',
                image: images.brandAdmin,
              },
              {
                icon: MonitorSmartphone,
                title: '2 · Shared content',
                body: 'Published records form the single source of truth — exported/imported as JSON today, live-synced via Appwrite once configured.',
                image: images.brandSync,
              },
              {
                icon: ShieldCheck,
                title: '3 · App & website',
                body: 'Visitors and the Android app only ever see published content. Drafts stay private; downloads link to real files only.',
                image: images.brandDownloads,
              },
            ].map((step) => (
              <div key={step.title} className="glass overflow-hidden rounded-[1.75rem]">
                <SmartImg image={step.image} className="h-44 w-full object-cover object-top" />
                <div className="p-6">
                  <h3 className="flex items-center gap-2 font-semibold text-taj-ink">
                    <step.icon size={18} className="text-taj-violet" /> {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center">
            <PreviewBadge>Manage once. Publish everywhere.</PreviewBadge>
          </p>
        </div>
      </section>

      {/* Download CTA */}
      <section className="px-4 py-14">
        <div className="glass relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] px-5 py-10 sm:px-12 sm:py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(560px 320px at 88% 0%, rgba(18, 150, 232,0.4), transparent 60%), radial-gradient(480px 300px at 0% 110%, rgba(11, 94, 215,0.28), transparent 60%)',
            }}
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-taj-ink sm:text-4xl">
                Get TAJ LABS on Android
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-taj-muted">
                Version {APK_VERSION}, package <code className="font-mono text-sm">com.tajlabs.app</code> —
                a direct APK test build from this website (not a Play Store release). The download
                page walks through the one-time install permission Android asks for.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <ApkDownloadButton />
                <Link to="/download" className="text-sm font-semibold text-taj-violet hover:underline">
                  Install steps &amp; details →
                </Link>
              </div>
              <div className="mt-4">
                <ApkStatusNote />
              </div>
            </div>
            <div className="taj-float mx-auto w-40 min-[420px]:w-44 sm:w-52">
              <PhoneFrame image={images.brandDownloads} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
