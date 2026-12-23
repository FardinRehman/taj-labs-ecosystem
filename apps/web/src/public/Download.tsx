import {
  BadgeCheck, FileDown, Info, MonitorSmartphone, Package, ShieldCheck, Smartphone,
} from 'lucide-react';
import { Link, useDocumentTitle } from '../app/router';
import { images } from '../assets/images';
import { APK_PACKAGE, APK_PATH, APK_VERSION, seedContent } from '../data/content';
import { useAdminStore } from '../hooks/useAdminStore';
import { formatDate } from '../utils';
import { ApkDownloadButton, ApkStatusNote, PhoneFrame, PreviewBadge, SectionHeading, SmartImg } from './shared';

const STEPS = [
  {
    title: 'Download the APK',
    body: 'Tap the download button above on your Android phone. The file is named taj-labs.apk and comes directly from this website.',
  },
  {
    title: 'Open the downloaded file',
    body: 'Tap the download notification, or find taj-labs.apk in your Downloads folder / file manager and open it.',
  },
  {
    title: 'Allow install permission (one time)',
    body: 'Because this is a direct test build — not a Play Store release — Android will ask whether your browser or file manager may install apps. Choose Settings → Allow from this source, then go back and tap Install. You can switch this permission off again afterwards in Settings → Apps → Special app access → Install unknown apps.',
  },
  {
    title: 'Install and open TAJ LABS',
    body: 'Tap Install, wait a few seconds, then Open. No account or login is needed to explore projects, save favorites and follow releases.',
  },
  {
    title: 'Updating later',
    body: 'Download the newer APK from this page and install it over the existing app — Android keeps your favorites and collections. Always download from this official page, not from forwarded copies.',
  },
];

export function DownloadPage() {
  useDocumentTitle(`Download TAJ LABS for Android — APK v${APK_VERSION}`);
  const { state } = useAdminStore();
  const release = state.releases.find((r) => r.projectId === 'taj-labs' && r.published && r.isLatest)
    ?? state.releases.find((r) => r.projectId === 'taj-labs' && r.published);

  return (
    <>
      <section className="relative overflow-hidden px-4 pt-12 pb-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(680px 400px at 85% 0%, rgba(18, 150, 232,0.35), transparent 60%), radial-gradient(560px 380px at 5% 45%, rgba(11, 94, 215,0.2), transparent 60%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="glass-soft inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-taj-violet">
              <Smartphone size={14} /> Android · Direct APK download
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-taj-ink sm:text-5xl">
              Download <span className="taj-gradient-text">TAJ LABS</span>
            </h1>
            <p className="mt-4 max-w-xl leading-relaxed text-taj-muted">
              The TAJ LABS Android app — discover, explore, download and follow projects in one
              liquid-glass ecosystem. This is a direct test build published from this website,
              not a Google Play Store release.
            </p>

            <div className="glass mt-7 max-w-xl rounded-[1.75rem] p-6">
              <div className="flex items-center gap-4">
                <SmartImg image={images.appIcon} className="h-14 w-14 rounded-[1rem] shadow-[0_12px_26px_rgba(11, 94, 215,0.3)]" />
                <div>
                  <p className="font-bold text-taj-ink">TAJ LABS {APK_VERSION}</p>
                  <p className="text-sm text-taj-muted">
                    Package <code className="font-mono text-[13px]">{APK_PACKAGE}</code>
                  </p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-taj-lavender px-2.5 py-1 text-[11px] font-semibold text-taj-violet">
                  <BadgeCheck size={13} /> Official build
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm [&_dd]:break-words">
                <div className="rounded-2xl bg-white/60 p-3">
                  <dt className="text-xs font-semibold tracking-wide text-taj-muted uppercase">Version</dt>
                  <dd className="mt-0.5 font-semibold text-taj-ink">{APK_VERSION}</dd>
                </div>
                <div className="rounded-2xl bg-white/60 p-3">
                  <dt className="text-xs font-semibold tracking-wide text-taj-muted uppercase">File</dt>
                  <dd className="mt-0.5 font-mono text-[13px] font-semibold text-taj-ink">taj-labs.apk</dd>
                </div>
                <div className="rounded-2xl bg-white/60 p-3">
                  <dt className="text-xs font-semibold tracking-wide text-taj-muted uppercase">Platform</dt>
                  <dd className="mt-0.5 font-semibold text-taj-ink">Android</dd>
                </div>
                <div className="rounded-2xl bg-white/60 p-3">
                  <dt className="text-xs font-semibold tracking-wide text-taj-muted uppercase">Released</dt>
                  <dd className="mt-0.5 font-semibold text-taj-ink">
                    {release ? formatDate(release.releaseDate) : '—'}
                  </dd>
                </div>
              </dl>
              <div className="mt-6">
                <ApkDownloadButton className="w-full sm:w-auto" />
              </div>
              <div className="mt-3">
                <ApkStatusNote />
              </div>
              <p className="mt-3 flex gap-2 text-[13px] leading-relaxed text-taj-muted">
                <Info size={15} className="mt-0.5 shrink-0" />
                <span>
                  Direct link: <code className="font-mono text-xs">{APK_PATH}</code>. Android may
                  ask permission to install from your browser or file manager — the steps below
                  explain exactly what to tap.
                </span>
              </p>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-md items-end justify-center">
            <div className="z-0 -mr-8 hidden w-40 rotate-[-5deg] sm:block">
              <PhoneFrame image={images.brandExplore} />
            </div>
            <div className="taj-float z-10 w-48 min-[420px]:w-56 sm:w-64">
              <PhoneFrame image={images.brandDownloads} eager />
            </div>
            <div className="z-0 -ml-8 hidden w-40 rotate-[5deg] sm:block">
              <PhoneFrame image={images.brandHome} />
            </div>
          </div>
        </div>
        <p className="relative mt-8 text-center">
          <PreviewBadge>TAJ LABS — Build • Explore • Innovate</PreviewBadge>
        </p>
      </section>

      {release && (
        <section className="px-4 py-10">
          <div className="glass mx-auto max-w-3xl rounded-[2rem] p-7">
            <h2 className="flex items-center gap-2 text-lg font-bold text-taj-ink">
              <Package size={19} className="text-taj-violet" /> {release.releaseTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-taj-muted">{release.changelog}</p>
          </div>
        </section>
      )}

      <section className="px-4 py-12">
        <div className="mx-auto max-w-3xl">
          <SectionHeading
            eyebrow="Install guide"
            title="Install in five steps"
            body="Installing an APK directly is normal for test builds. Android's permission prompt is expected — here is how to handle it safely."
          />
          <ol className="mt-10 space-y-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="glass flex gap-4 rounded-[1.75rem] p-6">
                <span className="taj-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-[0_8px_20px_rgba(11, 94, 215,0.35)]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-taj-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-taj-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="glass-soft mt-8 grid gap-4 rounded-[2rem] p-7 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-taj-ink">
                <ShieldCheck size={18} className="text-taj-violet" /> Stay safe
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">
                Only install TAJ LABS from this page. The package name must be{' '}
                <code className="font-mono text-[13px]">{APK_PACKAGE}</code>. If a copy from
                elsewhere asks for unusual permissions, do not install it — tell us via{' '}
                <Link to="/support" className="font-semibold text-taj-violet hover:underline">Support</Link>.
              </p>
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-semibold text-taj-ink">
                <MonitorSmartphone size={18} className="text-taj-violet" /> Prefer the web?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">
                Everything published is also browsable here: start with the{' '}
                <Link to="/project/taj-labs" className="font-semibold text-taj-violet hover:underline">
                  TAJ LABS project page
                </Link>{' '}
                or the <Link to="/projects" className="font-semibold text-taj-violet hover:underline">project catalogue</Link>.
                Questions? Email{' '}
                <a href={`mailto:${seedContent.site.supportEmail}`} className="font-semibold text-taj-violet hover:underline">
                  {seedContent.site.supportEmail}
                </a>.
              </p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <ApkDownloadButton label={`Download TAJ LABS v${APK_VERSION} APK`} />
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-taj-muted">
              <FileDown size={14} />
              Free direct download · No account needed · See our{' '}
              <Link to="/privacy" className="font-semibold text-taj-violet hover:underline">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
