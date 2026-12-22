import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Download,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { resolvePromptPack, type PromptPackConfig } from './prompts';

const CONTACT_URL = (import.meta.env.VITE_CONTACT_URL as string | undefined)?.trim() || '';

function getSourceFromUrl(): string {
  if (typeof window === 'undefined') return 'pos-video';
  const params = new URLSearchParams(window.location.search);
  return params.get('source')?.trim() || 'pos-video';
}

function parseBullet(raw: string): { bold: string; text: string } {
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 0 && colonIdx < 48) {
    return {
      bold: raw.slice(0, colonIdx + 1).trim(),
      text: raw.slice(colonIdx + 1).trim(),
    };
  }
  return { bold: '', text: raw.trim() };
}

export function App() {
  const source = useMemo(() => getSourceFromUrl(), []);
  const fallbackPack = useMemo(() => resolvePromptPack(source), [source]);
  const [pack, setPack] = useState<PromptPackConfig>(fallbackPack);

  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'client'>('student');
  const [website, setWebsite] = useState(''); // Honeypot anti-spam field
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [emailed, setEmailed] = useState(false);

  // Pull live prompt writeup & Google Docs link from the Google Sheets "Prompts" tab
  useEffect(() => {
    let active = true;
    fetch(`/api/prompt?source=${encodeURIComponent(source)}`)
      .then((r) => r.json())
      .then(
        (data: {
          ok?: boolean;
          prompt?: {
            source?: string;
            headline?: string;
            subtitle?: string;
            bullets?: string[];
            docUrl?: string;
          };
        }) => {
          if (!active || !data.ok || !data.prompt || !data.prompt.headline) return;
          const p = data.prompt;
          setPack((prev) => ({
            ...prev,
            id: p.source || prev.id,
            badge: 'Free Download · Master Prompt Pack',
            titleMain: p.headline || prev.titleMain,
            titleItalic: 'all you need',
            subtitle:
              p.subtitle ||
              'Get the exact step-by-step Master Prompt Pack used on George Digital to direct AI and build production-ready software.',
            buttonLabel: 'Open Master Prompt Pack (Google Docs)',
            docUrl: p.docUrl || prev.docUrl,
            features:
              p.bullets && p.bullets.length > 0 ? p.bullets.map(parseBullet) : prev.features,
          }));
        },
      )
      .catch(() => {
        // Keep fast local fallback silently
      });
    return () => {
      active = false;
    };
  }, [source]);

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
          source,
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
            {pack.badge}
          </span>

          <h1 className="hero-title">
            {pack.titleMain} — <em>{pack.titleItalic}</em>
          </h1>

          <p className="hero-sub">{pack.subtitle}</p>

          <ul className="feature-list">
            {pack.features.map((feat, idx) => (
              <li key={idx} className="feature-item">
                <CheckCircle2 className="feature-icon" size={18} aria-hidden="true" />
                <span>
                  {feat.bold ? <strong>{feat.bold} </strong> : null}
                  {feat.text}
                </span>
              </li>
            ))}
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
                  ? `We just sent a copy to ${email}. You can also open it immediately below:`
                  : `Your request is saved! Click below to open your Prompt Pack immediately:`}
              </p>

              <a
                className="btn btn--primary"
                href={pack.docUrl}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={18} aria-hidden="true" />
                {pack.buttonLabel}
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
                Enter your first name and email below to unlock the prompt pack immediately.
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
