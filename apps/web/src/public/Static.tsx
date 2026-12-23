import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, CheckCircle2, ChevronDown, LifeBuoy, Mail, MessageSquare, Send } from 'lucide-react';
import { Link, useDocumentTitle } from '../app/router';
import { OWNER_EMAIL, seedContent } from '../data/content';
import { useAdminStore } from '../hooks/useAdminStore';
import type { FeedbackCategory } from '../types';
import { nowIso, uid } from '../utils';
import { SectionHeading } from './shared';
import { submitPublicRecord } from '../services/appwrite/contentSync';

function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <section className="px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="TAJ LABS" title={title} body={`Last updated: ${updated}`} />
        <div className="glass legal-prose mt-10 rounded-[2rem] p-7 sm:p-10">{children}</div>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  useDocumentTitle('Privacy Policy — TAJ LABS');
  return (
    <LegalPage title="Privacy Policy" updated="23 December 2026">
      <p>
        TAJ LABS is a personal developer ecosystem by {seedContent.site.owner} — an Android app,
        this website and an Admin Control Center. This policy describes what the website and app
        actually do today, in plain language. Live sync through Appwrite is switched on, as
        described below.
      </p>

      <h2>What we do not do</h2>
      <ul>
        <li>No advertising, no ad trackers and no analytics beacons or third-party tracking scripts on this website.</li>
        <li>No cookies are set by this website for tracking or marketing.</li>
        <li>No account is required to browse projects or download the Android app, and there is no public registration.</li>
        <li>Your data is never sold or shared for marketing.</li>
      </ul>

      <h2>Data stored on your device</h2>
      <p>
        This website uses your browser&apos;s <strong>localStorage</strong> for functional
        purposes, and Appwrite (see below) for live content:
      </p>
      <ul>
        <li>
          <strong>Site content &amp; admin data:</strong> published content (projects, releases,
          announcements) is served from Appwrite and cached in localStorage so the site still
          works offline. Drafts and admin records are only visible to the signed-in administrator.
        </li>
        <li>
          <strong>Admin sign-in:</strong> the administrator signs in through Appwrite
          Authentication. The password is never stored by this website; Appwrite keeps a session
          cookie/local session so the admin stays signed in.
        </li>
        <li>
          <strong>Download clicks:</strong> tapping a download button records an anonymous event
          (project, platform, time — no personal information, no IP-based profiling by us) in
          Appwrite for the admin Analytics view, plus a local copy in your browser.
        </li>
        <li>
          <strong>Feedback you type:</strong> if you submit the support form, your message is sent
          to Appwrite and appears in the Admin Control Center inbox (see “Support messages” below).
        </li>
      </ul>
      <p>
        In the Android app, favorites and collections are stored locally on your device. Clearing
        the app&apos;s data or your browser&apos;s site data removes this information.
      </p>

      <h2>Support messages</h2>
      <p>
        The support form (and the Android app&apos;s feedback screen) sends your message — with the
        name and email you choose to include — to the owner&apos;s Appwrite project, where only the
        administrator can read it. You can also email{' '}
        <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a> — email is handled by the mailbox
        provider under its own privacy terms. Only include information you are comfortable sharing
        by email.
      </p>

      <h2>Hosting &amp; downloads</h2>
      <p>
        This website and the APK file are served by a static hosting provider (Vercel). Like any
        web host, it may keep standard server logs (such as IP address, browser type and requested
        URL) for security and reliability, under the provider&apos;s own privacy policy. TAJ LABS
        does not use those logs for tracking or profiling.
      </p>

      <h2>Live sync (Appwrite)</h2>
      <p>
        Published content, feedback/suggestions you submit, anonymous download-click events and
        the administrator account are stored in the owner&apos;s Appwrite Cloud project (Singapore
        region). Only published records are readable by visitors; drafts, feedback and admin data
        require the administrator&apos;s signed-in account. Appwrite processes this data under its
        own privacy terms as the backend provider.
      </p>

      <h2>Children</h2>
      <p>
        TAJ LABS is a developer portfolio/ecosystem and is not directed at children. Only the feedback details a visitor chooses to submit are collected, as described above.
      </p>

      <h2>Your choices &amp; contact</h2>
      <p>
        You can clear everything this site stored at any time via your browser&apos;s “clear site
        data” setting, and uninstall the Android app to remove its local data. Questions about
        privacy: <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}

export function TermsPage() {
  useDocumentTitle('Terms of Use — TAJ LABS');
  return (
    <LegalPage title="Terms of Use" updated="23 December 2026">
      <p>
        By using the TAJ LABS website or Android app you agree to these terms. TAJ LABS is a
        personal project by {seedContent.site.owner}; it is provided as-is, without warranties of
        any kind.
      </p>

      <h2>The service</h2>
      <ul>
        <li>TAJ LABS lets you discover, explore and download the owner&apos;s published software projects.</li>
        <li>Only published projects, releases and announcements are public; drafts may change or never be released.</li>
        <li>Features and content may change, pause or be removed at any time without notice.</li>
      </ul>

      <h2>Direct APK downloads</h2>
      <ul>
        <li>
          The Android app is offered as a direct APK test build from this website (package{' '}
          <code>com.tajlabs.app</code>), not through Google Play. Installing it requires allowing
          installs from your browser/file manager, as explained on the{' '}
          <Link to="/download">download page</Link>.
        </li>
        <li>Only download TAJ LABS from this official website. Copies obtained elsewhere are not supported and may not be genuine.</li>
        <li>You are responsible for your device, backups and any permission you grant during installation.</li>
      </ul>

      <h2>Acceptable use</h2>
      <ul>
        <li>Do not misuse the site or app: no attempts to break security, access the Admin Control Center without authorisation, scrape at abusive rates, or disrupt the service.</li>
        <li>Do not redistribute modified builds while presenting them as official TAJ LABS releases.</li>
        <li>Feedback and suggestions you send may be used to improve TAJ LABS without obligation or compensation.</li>
      </ul>

      <h2>Intellectual property</h2>
      <p>
        The TAJ LABS name, TL logo, design, text and images belong to the owner unless
        stated otherwise. Third-party names and technologies mentioned belong to their
        respective owners.
      </p>

      <h2>Liability</h2>
      <p>
        To the maximum extent permitted by law, the owner is not liable for any loss or damage
        arising from using (or being unable to use) the website, app or downloaded builds,
        including data loss on your device. Nothing in these terms limits liability that cannot be
        limited by law.
      </p>

      <h2>Changes &amp; contact</h2>
      <p>
        These terms may be updated as the ecosystem evolves; the “last updated” date above will
        change when they do. Questions: <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. See
        also the <Link to="/privacy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: 'How do I install the TAJ LABS app?',
    a: (
      <>
        Download the APK from the <Link to="/download">download page</Link> on your Android phone,
        open the file, allow installs from your browser/file manager when Android asks (one-time),
        then tap Install. Full steps are on that page.
      </>
    ),
  },
  {
    q: 'Why does Android warn me during installation?',
    a: 'Because this is a direct test build from the website, not a Google Play Store release. The warning is Android\'s standard prompt for any APK installed outside the Play Store. Only proceed for the file downloaded from this official site (package com.tajlabs.app).',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Browsing, downloading, favorites and collections work without any login. The Admin Control Center is private to the owner — there is no public registration.',
  },
  {
    q: 'Is my data tracked?',
    a: (
      <>
        No analytics beacons, ad trackers or tracking cookies. Favorites and site data stay in
        local storage on your device. Details are in the <Link to="/privacy">Privacy Policy</Link>.
      </>
    ),
  },
  {
    q: 'The download button says “APK being prepared”. What does that mean?',
    a: 'It means the published release could not be confirmed to carry the APK file, so no fake link is shown. The button activates automatically once the real file is published — if you still see this after a release is announced, refresh the page, or email us and we will help.',
  },
  {
    q: 'How do updates work?',
    a: 'Download the newer APK from the download page and install it over the existing app. Android keeps your favorites and collections. New releases are announced on the project page.',
  },
  {
    q: 'I found a bug or have an idea. Where do I send it?',
    a: (
      <>
        Use the form below or email <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>. Email also works if you prefer.
      </>
    ),
  },
];

export function SupportPage() {
  useDocumentTitle('Support — TAJ LABS');
  const { state, update, notify, toast } = useAdminStore();
  const [openFaq, setOpenFaq] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<FeedbackCategory>('General Feedback');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const [sendError, setSendError] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const t = nowIso();
    const record = {
      id: uid(),
      name: name.trim() || 'Website visitor',
      email: email.trim(),
      category,
      message: message.trim(),
      status: 'New' as const,
      internalNotes: '',
      createdAt: t,
      updatedAt: t,
    };
    try {
      // Live: lands in the Admin Control Center inbox via Appwrite.
      await submitPublicRecord('feedback', record);
      update({ feedback: [record, ...state.feedback] });
      notify('New feedback received', `${category} from ${record.name}`, 'feedback');
      toast('Feedback sent');
      setSendError('');
      setSent(true);
      setMessage('');
    } catch {
      setSent(false);
      setSendError(
        `Could not reach the server just now — please email ${OWNER_EMAIL} instead so your message is not lost.`,
      );
    }
  };

  return (
    <section className="px-4 py-12">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Support"
          title="We are here to help"
          body="Installation help, bug reports, ideas — start with the FAQ, or reach out directly."
        />

        <div className="mt-10 grid items-start gap-5 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="glass rounded-[2rem] p-7">
              <span className="taj-gradient mb-4 flex h-11 w-11 items-center justify-center rounded-2xl text-white">
                <Mail size={20} />
              </span>
              <h2 className="text-lg font-bold text-taj-ink">Email support</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">
                The fastest guaranteed route to the owner, {seedContent.site.owner}:
              </p>
              <a
                href={`mailto:${OWNER_EMAIL}?subject=TAJ%20LABS%20support`}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-5 py-2.5 text-sm font-semibold text-taj-violet ring-1 ring-[#0b5ed7]/30 transition hover:bg-white"
              >
                <Send size={15} /> {OWNER_EMAIL}
              </a>
              <p className="mt-3 text-xs text-taj-muted">
                Include your Android version and app version (shown on the download page) for bug
                reports.
              </p>
            </div>

            <div className="glass rounded-[2rem] p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold text-taj-ink">
                <LifeBuoy size={19} className="text-taj-violet" /> Frequently asked questions
              </h2>
              <div className="mt-4 divide-y divide-white/70">
                {FAQS.map((faq, i) => (
                  <div key={faq.q}>
                    <button
                      className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-semibold text-taj-ink"
                      onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                      aria-expanded={openFaq === i}
                    >
                      {faq.q}
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-taj-muted transition ${openFaq === i ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {openFaq === i && (
                      <div className="legal-prose pb-4 text-sm leading-relaxed text-taj-muted">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass rounded-[2rem] p-7">
            <span className="taj-gradient mb-4 flex h-11 w-11 items-center justify-center rounded-2xl text-white">
              <MessageSquare size={20} />
            </span>
            <h2 className="text-lg font-bold text-taj-ink">Send feedback</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-taj-muted">
              Bug reports, feature requests and suggestions are sent through Appwrite and land in
              the Admin Control Center inbox.
            </p>

            {sendError && (
              <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {sendError}
              </p>
            )}
            {sent && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                Thank you — your feedback was sent to the Admin Control Center inbox.
              </p>
            )}

            <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">Your name</span>
                  <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">Email</span>
                  <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="For a reply (optional)" />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">Category</span>
                <select
                  className="field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                >
                  <option>General Feedback</option>
                  <option>Bug Report</option>
                  <option>Feature Request</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold tracking-wide text-taj-muted uppercase">Message *</span>
                <textarea
                  className="field min-h-32"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what happened, or what you would love to see…"
                />
              </label>
              <button
                type="submit"
                className="taj-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(11, 94, 215,0.38)] transition hover:brightness-105"
              >
                <Send size={16} /> Send feedback
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage() {
  useDocumentTitle('Page not found — TAJ LABS');
  return (
    <section className="px-4 py-20">
      <div className="glass mx-auto max-w-xl rounded-[2rem] px-6 py-14 text-center">
        <p className="taj-gradient-text text-6xl font-bold">404</p>
        <h1 className="mt-3 text-2xl font-bold text-taj-ink">This page is not in the ecosystem</h1>
        <p className="mt-2 text-sm text-taj-muted">
          The link may be old, or the page has moved. Everything published lives one tap away.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="taj-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow hover:brightness-105">
            <ArrowLeft size={15} /> Home
          </Link>
          <Link to="/projects" className="glass-soft inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold text-taj-ink hover:bg-white">
            Projects
          </Link>
          <Link to="/download" className="glass-soft inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold text-taj-ink hover:bg-white">
            Download
          </Link>
        </div>
      </div>
    </section>
  );
}
