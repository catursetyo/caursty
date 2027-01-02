import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, LogIn, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  getOwnerAccess,
  isSupabaseConfigured,
  onOwnerAuthChange,
  requestOwnerMagicLink,
  signOutOwner,
} from '../lib/guestbookApi';
import { isTurnstileConfigured } from '../lib/supabase';
import TurnstileChallenge from '../components/ui/TurnstileChallenge';

export default function OwnerLogin() {
  const busyRef = useRef(false);
  const [email, setEmail] = useState('');
  const [access, setAccess] = useState({ isOwner: false, session: null });
  const [status, setStatus] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    const refreshAccess = () => {
      getOwnerAccess()
        .then((result) => {
          if (active) setAccess(result);
        })
        .catch(() => {
          if (active) setStatus('Owner access could not be verified.');
        })
        .finally(() => {
          if (active && !busyRef.current) setLoading(false);
        });
    };

    refreshAccess();
    const unsubscribe = onOwnerAuthChange(() => queueMicrotask(refreshAccess));

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    if (busyRef.current || loading) return;
    busyRef.current = true;
    setLoading(true);
    setStatus('');

    try {
      await requestOwnerMagicLink(email.trim(), captchaToken);
      setStatus('Check your email to finish signing in.');
    } catch {
      setStatus('The sign-in link could not be sent.');
    } finally {
      setCaptchaToken('');
      setCaptchaReset((value) => value + 1);
      busyRef.current = false;
      setLoading(false);
    }
  }

  async function handleLogout() {
    if (busyRef.current || loading) return;
    busyRef.current = true;
    setLoading(true);
    setStatus('');
    try {
      await signOutOwner();
      setAccess({ isOwner: false, session: null });
      setStatus('Owner session ended.');
    } catch {
      setStatus('Could not sign out.');
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="page-shell archive-page owner-login">
      <Link className="soft-link owner-login-back" to="/">
        <ArrowLeft aria-hidden="true" /> home
      </Link>
      <p className="meta">private access</p>
      <h1 className="page-title">Guestbook owner</h1>

      {!isSupabaseConfigured && <p className="muted owner-login-copy">Owner access is not available on this deployment.</p>}
      {loading && <p className="muted owner-login-copy">Checking owner access...</p>}

      {!loading && isSupabaseConfigured && access.isOwner && (
        <div className="owner-login-panel">
          <p>You are signed in as caur. Owner controls are now available in the homepage guestbook.</p>
          <div className="owner-login-actions">
            <Link className="command-button" to="/#guestbook">open guestbook</Link>
            <button className="command-button" type="button" onClick={handleLogout} disabled={loading}>
              logout <LogOut aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {!loading && isSupabaseConfigured && !access.isOwner && !isTurnstileConfigured && (
        <p className="muted">Owner sign-in is temporarily unavailable.</p>
      )}

      {!loading && isSupabaseConfigured && !access.isOwner && isTurnstileConfigured && (
        <form className="owner-login-form" onSubmit={handleLogin}>
          {access.session && <p className="muted">This session does not have owner access.</p>}
          <label className="field">
            <span>Owner email</span>
            <input type="email" autoComplete="email" value={email} required onChange={(event) => setEmail(event.target.value)} />
          </label>
          <TurnstileChallenge onVerify={setCaptchaToken} resetKey={captchaReset} />
          <button className="command-button" type="submit" disabled={loading || !captchaToken}>
            send magic link <LogIn aria-hidden="true" />
          </button>
          {access.session && (
            <button className="guestbook-text-button soft-link" type="button" onClick={handleLogout} disabled={loading}>
              clear current session
            </button>
          )}
        </form>
      )}

      <p className="form-status" aria-live="polite">{status}</p>
    </section>
  );
}
