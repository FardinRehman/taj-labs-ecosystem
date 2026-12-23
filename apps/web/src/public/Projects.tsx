import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, ExternalLink, Github, Rocket, Search, X } from 'lucide-react';
import { Link, useDocumentTitle } from '../app/router';
import { images } from '../assets/images';
import { useAdminStore } from '../hooks/useAdminStore';
import { formatDate } from '../utils';
import { ApkDownloadButton, ApkStatusNote, PhoneFrame, PreviewBadge, SectionHeading, SmartImg } from './shared';

export function ProjectsPage() {
  useDocumentTitle('Projects — TAJ LABS');
  const { state } = useAdminStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(
    () => new URLSearchParams(window.location.search).get('category') ?? 'all',
  );

  const published = state.projects.filter((p) => p.status === 'published');
  const visibleCategories = state.categories.filter((c) => c.visible);

  // Keep ?category= shareable; unknown ids fall back to All once categories load.
  useEffect(() => {
    if (category !== 'all' && visibleCategories.length > 0 && !visibleCategories.some((c) => c.id === category)) {
      setCategory('all');
      return;
    }
    const url = new URL(window.location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    window.history.replaceState(null, '', url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, visibleCategories.length]);
  const filtered = useMemo(
    () =>
      published.filter((p) => {
        const cats = p.categoryIds?.length ? p.categoryIds : [p.categoryId];
        return (
          (category === 'all' || cats.includes(category)) &&
          `${p.name} ${p.shortDescription}`.toLowerCase().includes(query.trim().toLowerCase())
        );
      }),
    [published, category, query],
  );

  return (
    <section className="px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Projects"
          title="Explore the ecosystem"
          body="Published projects only — the same catalogue the Android app shows. Drafts and archived work stay private in the Admin Control Center."
        />

        <div className="mx-auto mt-9 max-w-2xl">
          <div className="glass-soft relative rounded-full p-1.5">
            <Search size={17} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-taj-muted" />
            <input
              className="field !min-h-11 !rounded-full !border-0 !bg-transparent pr-11 pl-11 shadow-none"
              placeholder="Search projects…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search projects"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-taj-muted transition hover:bg-white/70 hover:text-taj-ink"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div
            className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0"
            role="group"
            aria-label="Filter by category"
          >
            {[{ id: 'all', name: 'All' }, ...visibleCategories].map((c) => {
              const count =
                c.id === 'all'
                  ? published.length
                  : published.filter((p) => (p.categoryIds?.length ? p.categoryIds : [p.categoryId]).includes(c.id)).length;
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  aria-pressed={active}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? 'taj-gradient text-white shadow-[0_8px_20px_rgba(11,94,215,0.35)]'
                      : 'glass-soft text-taj-muted hover:text-taj-ink'
                  }`}
                >
                  {c.name}
                  <span
                    className={`rounded-full px-1.5 py-px text-[11px] font-semibold ${
                      active ? 'bg-white/25 text-white' : 'bg-taj-lavender text-taj-violet'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-soft mx-auto mt-10 max-w-xl rounded-[2rem] px-6 py-14 text-center">
            <h3 className="font-semibold text-taj-ink">No published projects match</h3>
            <p className="mt-1 text-sm text-taj-muted">
              Try a different search or category. New projects appear here as soon as they are
              published in the Admin Control Center.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const cats = (p.categoryIds?.length ? p.categoryIds : [p.categoryId])
                .map((id) => state.categories.find((c) => c.id === id)?.name)
                .filter(Boolean);
              const techs = p.technologyIds
                .map((id) => state.technologies.find((t) => t.id === id)?.name)
                .filter(Boolean);
              return (
                <article key={p.id} className="glass flex flex-col overflow-hidden rounded-[2rem]">
                  <div className="relative">
                    {p.thumbnailUrl ? (
                      <img src={p.thumbnailUrl} alt={`${p.name} cover`} className="h-52 w-full object-cover" loading="lazy" />
                    ) : (
                      <SmartImg image={images.brandEcosystem} className="h-52 w-full object-cover" />
                    )}
                    {p.featured && (
                      <span className="taj-gradient absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold text-white shadow">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-bold text-taj-ink">{p.name}</h3>
                    <p className="mt-0.5 text-sm font-medium text-taj-violet">{p.shortDescription}</p>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-taj-muted">
                      {p.fullDescription}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {[...cats, ...techs].slice(0, 6).map((name) => (
                        <span key={name} className="rounded-full bg-taj-lavender px-2.5 py-0.5 text-[11px] font-semibold text-taj-violet">
                          {name}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-taj-muted">
                      <span>
                        {p.latestVersion ? `v${p.latestVersion} · ` : ''}
                        {p.supportedPlatforms.join(' · ')}
                      </span>
                      {p.githubUrl && (
                        <a
                          href={p.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-taj-violet hover:underline"
                        >
                          <Github size={13} /> GitHub
                        </a>
                      )}
                    </p>
                    <Link
                      to={`/project/${p.slug}`}
                      className="taj-gradient mt-4 inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(11, 94, 215,0.35)] hover:brightness-105"
                    >
                      View project <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { state } = useAdminStore();
  const project = state.projects.find((p) => p.slug === slug && p.status === 'published');
  useDocumentTitle(project ? `${project.name} — TAJ LABS` : 'Project not found — TAJ LABS');

  if (!project) {
    return (
      <section className="px-4 py-20">
        <div className="glass mx-auto max-w-xl rounded-[2rem] px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-taj-ink">Project not found</h1>
          <p className="mt-2 text-sm text-taj-muted">
            This project is not published (or does not exist). Only published projects are public.
          </p>
          <Link to="/projects" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-taj-violet hover:underline">
            <ArrowLeft size={15} /> Back to projects
          </Link>
        </div>
      </section>
    );
  }

  const features = project.features.split('\n').map((f) => f.trim()).filter(Boolean);
  const cats = (project.categoryIds?.length ? project.categoryIds : [project.categoryId])
    .map((id) => state.categories.find((c) => c.id === id)?.name)
    .filter(Boolean);
  const techs = project.technologyIds
    .map((id) => state.technologies.find((t) => t.id === id)?.name)
    .filter(Boolean);
  const releases = state.releases
    .filter((r) => r.projectId === project.id && r.published)
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
  const gallery = [
    images.brandHome, images.brandExplore, images.brandProject,
    images.brandDownloads, images.brandFavorites, images.brandProfile,
  ];

  return (
    <>
      <section className="relative overflow-hidden px-4 pt-10 pb-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(680px 400px at 85% 0%, rgba(18, 150, 232,0.35), transparent 60%), radial-gradient(560px 380px at 5% 40%, rgba(11, 94, 215,0.2), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-taj-violet hover:underline">
              <ArrowLeft size={15} /> All projects
            </Link>
            <div className="mt-5 flex items-center gap-4">
              <SmartImg image={images.appIcon} className="h-16 w-16 rounded-[1.1rem] shadow-[0_14px_30px_rgba(11, 94, 215,0.3)]" />
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-balance break-words text-taj-ink sm:text-4xl">{project.name}</h1>
                <p className="font-medium text-taj-violet">{project.shortDescription}</p>
              </div>
            </div>
            <p className="mt-5 leading-relaxed text-taj-muted">{project.fullDescription}</p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {[...cats, ...techs].map((name) => (
                <span key={name} className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-taj-violet ring-1 ring-[#0b5ed7]/25">
                  {name}
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm text-taj-muted">
              {project.latestVersion ? `Version ${project.latestVersion} · ` : ''}
              {project.supportedPlatforms.join(' · ')}
              {project.updatedAt ? ` · Updated ${formatDate(project.updatedAt)}` : ''}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.slug === 'taj-labs' && (
                <>
                  <ApkDownloadButton />
                  <Link
                    to="/download"
                    className="glass-soft inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-taj-ink hover:bg-white"
                  >
                    <Download size={16} /> Install steps
                  </Link>
                </>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="taj-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(11, 94, 215,0.35)] hover:brightness-105"
                >
                  <Github size={16} /> View on GitHub
                </a>
              )}
              {project.websiteUrl && (
                <a
                  href={project.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-soft inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-taj-ink hover:bg-white"
                >
                  <ExternalLink size={16} /> Live website
                </a>
              )}
            </div>
            {project.slug === 'taj-labs' && (
              <div className="mt-4">
                <ApkStatusNote />
              </div>
            )}
          </div>
          {project.slug === 'taj-labs' ? (
          <div className="relative mx-auto flex w-full max-w-md items-end justify-center">
            <div className="z-0 -mr-8 hidden w-40 rotate-[-5deg] sm:block">
              <PhoneFrame image={images.brandSplash} />
            </div>
            <div className="taj-float z-10 w-48 min-[420px]:w-56 sm:w-64">
              <PhoneFrame image={images.brandHome} eager />
            </div>
            <div className="z-0 -ml-8 hidden w-40 rotate-[5deg] sm:block">
              <PhoneFrame image={images.brandProject} />
            </div>
          </div>
          ) : project.thumbnailUrl ? (
            <div className="glass overflow-hidden rounded-[2rem] p-2">
              <img src={project.thumbnailUrl} alt={`${project.name} cover`} className="w-full rounded-[1.6rem] object-cover" />
            </div>
          ) : null}
        </div>
      </section>

      {features.length > 0 && (
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Features" title={`Inside ${project.name}`} />
          <div className="glass mx-auto mt-9 max-w-3xl rounded-[2rem] p-5 sm:p-7">
            <ul className="space-y-3.5">
              {features.map((f) => (
                <li key={f} className="flex gap-3 text-[15px] leading-relaxed text-taj-ink">
                  <span className="taj-gradient mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white">
                    <Check size={12} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            {project.installationInstructions && (
              <p className="mt-6 rounded-2xl bg-white/60 p-4 text-sm text-taj-muted">
                <strong className="text-taj-ink">Installing:</strong> {project.installationInstructions}
              </p>
            )}
          </div>
        </div>
      </section>
      )}

      {project.slug === 'taj-labs' && (
      <section className="px-4 py-12">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Inside the app"
            title="Home, Explore, Downloads, Favorites, Profile"
            body="Floating liquid-glass navigation over soft icy-blue surfaces, carrying the official TAJ LABS TL mark throughout."
          />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {gallery.map((image) => (
              <PhoneFrame key={image.src} image={image} />
            ))}
          </div>
          <p className="mt-5 text-center">
            <PreviewBadge>TAJ LABS — Build • Explore • Innovate</PreviewBadge>
          </p>
        </div>
      </section>
      )}

      {releases.length > 0 && (
      <section className="px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="Releases" title="Release history" />
          <div className="mt-9 space-y-4">
            {releases.length === 0 && (
              <div className="glass-soft rounded-[2rem] px-6 py-10 text-center text-sm text-taj-muted">
                No published releases yet.
              </div>
            )}
            {releases.map((r) => (
              <article key={r.id} className="glass rounded-[1.75rem] p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="taj-gradient flex h-9 w-9 items-center justify-center rounded-xl text-white">
                    <Rocket size={17} />
                  </span>
                  <h3 className="font-semibold text-taj-ink">{r.releaseTitle}</h3>
                  {r.isLatest && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                      Latest
                    </span>
                  )}
                  <span className="ml-auto text-xs text-taj-muted">
                    v{r.version} · {formatDate(r.releaseDate)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-taj-muted">{r.changelog}</p>
                <div className="mt-4">
                  <ApkDownloadButton label={`Download v${r.version} APK`} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
