import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Download,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

const PROMPT_DOWNLOAD_URL =
  (import.meta.env.VITE_PROMPT_DOWNLOAD_URL as string | undefined)?.trim() ||
  'https://docs.google.com/document/d/1xHhDyI8A_tDwDR9voMdUS9QJ5EH0-fuc9sfmFFKAcHU/edit?tab=t.0#heading=h.d7yr35b59fvq';

const CONTACT_URL = (import.meta.env.VITE_CONTACT_URL as string | undefined)?.trim() || '';

function getSourceFromUrl(): string {
  if (typeof window === 'undefined') return 'pos-youtube-video';
  const params = new URLSearchParams(window.location.search);
  return params.get('source')?.trim() || 'pos-youtube-video';
}

export function App() {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'client'>('student');
  const [website, setWebsite] = useState(''); // Honeypot anti-spam field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [emailed, setEmailed] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          email,
          role,
          website,
          source: getSourceFromUrl(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        emailed?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error ?? 'Something went wrong. Please try again.');
      }
      setEmailed(Boolean(data.emailed));
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <div className="container">
        <section>
          <span className="badge">
            <Sparkles size={14} aria-hidden="true" />
            Free Download · Phase 0–10 Prompt Pack
          </span>

          <h1 className="hero-title">
            Build a Real Offline POS &amp; Inventory App — <em>all you need</em>
          </h1>

          <p className="hero-sub">
            Get the exact step-by-step Phase 0 to Phase 10 Master Prompt Pack used on{' '}
            <strong>George Digital</strong> to build a white-label POS system that sells, prints
            receipts, and auto-syncs with zero internet.
          </p>

          <ul className="feature-list">
            <li className="feature-item">
              <CheckCircle2 className="feature-icon" size={18} aria-hidden="true" />
              <span>
                <strong>Complete Phase 0–10 Prompts:</strong> Copy, direct your AI step-by-step,
                and avoid broken toy apps.
              </span>
            </li>
            <li className="feature-item">
              <CheckCircle2 className="feature-icon" size={18} aria-hidden="true" />
              <span>
                <strong>Offline-First + Idempotent Sync:</strong> IndexedDB local writes, zero
                duplicate sales, and append-only stock ledger rules.
              </span>
            </li>
            <li className="feature-item">
              <CheckCircle2 className="feature-icon" size={18} aria-hidden="true" />
              <span>
                <strong>Production Retail Features:</strong> Owner/Manager/Cashier RBAC, 58mm/80mm
                receipts, barcodes, shifts &amp; reports.
              </span>
            </li>
            <li className="feature-item">
              <CheckCircle2 className="feature-icon" size={18} aria-hidden="true" />
              <span>
                <strong>Instant Access:</strong> Download immediately on the next screen + receive
                a backup copy straight to your inbox.
              </span>
            </li>
          </ul>
        </section>

        <section className="card" aria-label="Download prompt pack form">
          {submitted ? (
            <div className="success-box">
              <span className="success-pill">
                <CheckCircle2 size={16} aria-hidden="true" />
                You&apos;re in, {firstName}!
              </span>
              <h2 className="card-title">Your Prompt Pack Is Ready</h2>
              <p className="card-sub" style={{ marginBottom: 4 }}>
                {emailed
                  ? `We just sent a copy to ${email}. You can also download it immediately below:`
                  : `Your request is saved! Click below to download the Phase 0–10 Prompt Pack immediately:`}
              </p>

              <a
                className="btn btn--primary"
                href={PROMPT_DOWNLOAD_URL}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={18} aria-hidden="true" />
                Open Phase 0–10 Prompt Pack (Google Docs)
              </a>

              {CONTACT_URL && (
                <>
                  <hr className="divider" />
                  <p className="card-sub" style={{ marginBottom: 4 }}>
                    <strong>Want a custom POS, Hospital, Hotel, or School system</strong> built for
                    your business?
                  </p>
                  <a
                    className="btn btn--secondary"
                    href={CONTACT_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Briefcase size={18} aria-hidden="true" />
                    Work With George Digital
                  </a>
                </>
              )}
            </div>
          ) : (
            <>
              <h2 className="card-title">Get Instant Access (Free)</h2>
              <p className="card-sub">
                Enter your first name and email below to unlock the Phase 0–10 Prompt Pack
                immediately.
              </p>

              <form className="form" onSubmit={handleSubmit}>
                {error && (
                  <div className="error-box" role="alert">
                    {error}
                  </div>
                )}

                {/* Honeypot anti-spam field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    id="firstName"
                    className="input"
                    type="text"
                    placeholder="e.g. Samuel"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    className="input"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label>What best describes you?</label>
                  <div className="role-grid" role="radiogroup" aria-label="Your goal">
                    <button
                      type="button"
                      className={`role-btn ${role === 'student' ? 'role-btn--active' : ''}`}
                      aria-pressed={role === 'student'}
                      onClick={() => setRole('student')}
                    >
                      <GraduationCap size={18} aria-hidden="true" />
                      Learning AI Apps
                    </button>
                    <button
                      type="button"
                      className={`role-btn ${role === 'client' ? 'role-btn--active' : ''}`}
                      aria-pressed={role === 'client'}
                      onClick={() => setRole('client')}
                    >
                      <Briefcase size={18} aria-hidden="true" />
                      Business Owner
                    </button>
                  </div>
                </div>

                <button className="btn btn--primary" type="submit" disabled={submitting}>
                  {submitting ? 'Unlocking Prompt Pack...' : 'Send Me the Prompt Pack'}
                  {!submitting && <ArrowRight size={18} aria-hidden="true" />}
                </button>

                <p className="fine-print">No spam. Unsubscribe anytime with one click.</p>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
