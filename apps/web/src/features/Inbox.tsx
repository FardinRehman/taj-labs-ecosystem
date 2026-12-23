import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Feedback, FeedbackStatus, Suggestion, SuggestionStatus } from '../types';
import { useAdminStore } from '../hooks/useAdminStore';
import {
  Badge, Btn, Card, EmptyState, Field, Modal, SectionHeader, statusTone,
} from '../components/ui';
import { formatDateTime, nowIso } from '../utils';

const FEEDBACK_STATUSES: FeedbackStatus[] = [
  'New', 'Under Review', 'In Progress', 'Resolved', 'Rejected',
];
const SUGGESTION_STATUSES: SuggestionStatus[] = [
  'New', 'Under Consideration', 'Approved', 'Rejected',
];

/**
 * Feedback inbox. Submissions arrive from the Android app / website via the
 * shared Appwrite backend once live; in local preview the inbox is honestly
 * empty until real submissions exist. Internal notes are never public.
 */
export function FeedbackInbox() {
  const { state, update, log, toast } = useAdminStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [open, setOpen] = useState<Feedback | null>(null);

  const filtered = state.feedback.filter(
    (f) =>
      (statusFilter === 'all' || f.status === statusFilter) &&
      `${f.name} ${f.email} ${f.category} ${f.message}`.toLowerCase().includes(query.toLowerCase()),
  );

  const setStatus = (f: Feedback, status: FeedbackStatus) => {
    update({
      feedback: state.feedback.map((x) =>
        x.id === f.id ? { ...x, status, updatedAt: nowIso() } : x,
      ),
    });
    log('Feedback status changed', `${f.category} → ${status}`);
    toast(`Feedback marked ${status}`);
    setOpen((o) => (o && o.id === f.id ? { ...o, status } : o));
  };

  return (
    <>
      <SectionHeader
        title="Feedback"
        subtitle="Review visitor feedback from the app and website, and moderate its status."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-taj-muted" />
          <input className="field pl-9" placeholder="Search feedback…" value={query}
            onChange={(e) => setQuery(e.target.value)} />
        </div>
        {(['all', ...FEEDBACK_STATUSES] as const).map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`inline-flex min-h-10 items-center rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              statusFilter === s ? 'taj-gradient text-white shadow' : 'bg-white/70 text-taj-muted hover:bg-white'
            }`}>
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {state.feedback.length === 0 ? (
        <EmptyState
          title="No feedback yet"
          body="When visitors submit general feedback, bug reports or feature requests in the TAJ LABS app or website, they will land here via the shared Appwrite backend."
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matches" body="No feedback matches that search and filter." />
      ) : (
        <Card className="!p-2">
          <ul className="divide-y divide-white/70">
            {filtered.map((f) => (
              <li key={f.id}>
                <button onClick={() => setOpen({ ...f })}
                  className="flex w-full items-center gap-3 px-3 py-3.5 text-left transition hover:bg-white/50">
                  <span className="taj-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white">
                    {(f.name || 'V').charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{f.message}</span>
                    <span className="block truncate text-xs text-taj-muted">
                      {f.name || 'Anonymous'}{f.email && ` · ${f.email}`} · {formatDateTime(f.createdAt)}
                    </span>
                  </span>
                  <span className="hidden shrink-0 sm:inline-flex"><Badge>{f.category}</Badge></span>
                  <Badge tone={statusTone(f.status)}>{f.status}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Modal open={Boolean(open)} title="Feedback Detail" onClose={() => setOpen(null)}>
        {open && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              <Badge>{open.category}</Badge>
              <Badge tone={statusTone(open.status)}>{open.status}</Badge>
              <span className="text-xs text-taj-muted">{formatDateTime(open.createdAt)}</span>
            </div>
            <p className="rounded-2xl bg-white/60 p-4 text-sm whitespace-pre-wrap">{open.message}</p>
            <p className="text-sm text-taj-muted">
              From {open.name || 'Anonymous'}{open.email && ` (${open.email})`}
            </p>
            <Field label="Internal notes (private, never shown publicly)">
              <textarea className="field" rows={2} value={open.internalNotes}
                onChange={(e) => setOpen({ ...open, internalNotes: e.target.value })} />
            </Field>
            <div className="flex flex-wrap gap-2">
              {FEEDBACK_STATUSES.map((s) => (
                <Btn key={s} variant={open.status === s ? 'primary' : 'soft'}
                  onClick={() => setStatus(open, s)}>
                  {s}
                </Btn>
              ))}
            </div>
            <div className="flex justify-end">
              <Btn variant="primary"
                onClick={() => {
                  update({
                    feedback: state.feedback.map((x) =>
                      x.id === open.id ? { ...open, updatedAt: nowIso() } : x,
                    ),
                  });
                  toast('Feedback saved');
                  setOpen(null);
                }}>
                Save Notes
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

export function SuggestionsInbox() {
  const { state, update, log, toast } = useAdminStore();
  const [open, setOpen] = useState<Suggestion | null>(null);

  const setStatus = (s: Suggestion, status: SuggestionStatus) => {
    update({
      suggestions: state.suggestions.map((x) =>
        x.id === s.id ? { ...x, status, updatedAt: nowIso() } : x,
      ),
    });
    log('Suggestion status changed', `${s.title} → ${status}`);
    toast(`Suggestion ${status.toLowerCase()}`);
    setOpen((o) => (o && o.id === s.id ? { ...o, status } : o));
  };

  return (
    <>
      <SectionHeader
        title="Suggestions"
        subtitle="Project, feature and tool ideas from visitors — kept separate from published data."
      />
      {state.suggestions.length === 0 ? (
        <EmptyState
          title="No suggestions yet"
          body="Visitor suggestions submitted in the app or website will appear here for approval, rejection or further consideration."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {state.suggestions.map((s) => (
            <Card key={s.id}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{s.title}</h3>
                <Badge tone={statusTone(s.status)}>{s.status}</Badge>
              </div>
              <p className="mt-1 line-clamp-3 text-sm text-taj-muted">{s.description}</p>
              <p className="mt-2 text-xs text-taj-muted">
                {s.name || 'Anonymous'} · {formatDateTime(s.createdAt)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn variant="primary" onClick={() => setStatus(s, 'Approved')}>Approve</Btn>
                <Btn variant="danger" onClick={() => setStatus(s, 'Rejected')}>Reject</Btn>
                <Btn onClick={() => setStatus(s, 'Under Consideration')}>Under Consideration</Btn>
                <Btn variant="ghost" onClick={() => setOpen({ ...s })}>View</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={Boolean(open)} title="Suggestion Detail" onClose={() => setOpen(null)}>
        {open && (
          <div className="space-y-4">
            <div className="flex gap-1.5">
              <Badge tone={statusTone(open.status)}>{open.status}</Badge>
              <span className="text-xs text-taj-muted">{formatDateTime(open.createdAt)}</span>
            </div>
            <h3 className="font-semibold">{open.title}</h3>
            <p className="rounded-2xl bg-white/60 p-4 text-sm whitespace-pre-wrap">{open.description}</p>
            <p className="text-sm text-taj-muted">
              From {open.name || 'Anonymous'}{open.email && ` (${open.email})`}
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTION_STATUSES.map((s) => (
                <Btn key={s} variant={open.status === s ? 'primary' : 'soft'}
                  onClick={() => setStatus(open, s)}>
                  {s}
                </Btn>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
