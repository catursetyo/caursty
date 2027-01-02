import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Heart, LogOut, MessageCircle, Send, Trash2 } from 'lucide-react';
import {
  fetchGuestbook,
  hasGuestbookSession,
  isSupabaseConfigured,
  moderateGuestbookEntry,
  signOutOwner,
  submitGuestbookMessage,
  submitOwnerReply,
  toggleRemoteLike,
} from '../lib/guestbookApi';
import { addMessage, parseStoredMessages, toggleLike } from '../lib/guestbook';
import TurnstileChallenge from '../components/ui/TurnstileChallenge';

const STORAGE_KEY = 'caur_guestbook';
const dateFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });

export default function Guestbook({ embedded = false }) {
  const remote = isSupabaseConfigured;
  const localPreview = !remote && import.meta.env.DEV;
  const sectionRef = useRef(null);
  const [messages, setMessages] = useState(() => (localPreview ? readMessages() : []));
  const [form, setForm] = useState({ name: '', message: '' });
  const [replyTo, setReplyTo] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [pendingLikeId, setPendingLikeId] = useState(null);
  const [status, setStatus] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [nearby, setNearby] = useState(() => !embedded || typeof window === 'undefined' || !('IntersectionObserver' in window));
  const [loading, setLoading] = useState(remote);
  const [unavailable, setUnavailable] = useState(!remote && !localPreview);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    if (!localPreview) return;
    // ponytail: local demo fallback until Supabase credentials are configured.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [localPreview, messages]);

  useEffect(() => {
    if (nearby) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: '400px' });

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [nearby]);

  useEffect(() => {
    if (!remote || !nearby) return undefined;

    let active = true;
    fetchGuestbook()
      .then((result) => {
        if (!active) return;
        applyRemoteState(result);
      })
      .catch(() => {
        if (active) setUnavailable(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [remote, nearby]);

  function applyRemoteState(result) {
    setMessages(result.messages);
    setIsOwner(result.isOwner);
    setHasSession(result.hasSession);
    setUnavailable(false);
  }

  async function reloadRemote() {
    applyRemoteState(await fetchGuestbook());
  }

  function resetCaptcha() {
    setCaptchaToken('');
    setCaptchaReset((value) => value + 1);
  }

  async function handleMessageSubmit(event) {
    event.preventDefault();
    if (busyId) return;

    const trimmedName = form.name.trim();
    const trimmedMessage = form.message.trim();
    if (trimmedName.length < 2 || trimmedName.length > 40 || !trimmedMessage || trimmedMessage.length > 280) {
      setStatus('Please check the name and message length.');
      return;
    }

    if (remote && !hasSession && !captchaToken) {
      setStatus('Complete the spam verification before sending a message.');
      return;
    }

    const usedCaptcha = remote && !hasSession && Boolean(captchaToken);
    let succeeded = false;
    setBusyId('message');
    setStatus('');

    try {
      if (remote) {
        await submitGuestbookMessage({ name: trimmedName, message: trimmedMessage }, captchaToken);
        await reloadRemote();
        setStatus('Message published.');
      } else {
        setMessages((items) => addMessage(items, { name: trimmedName, message: trimmedMessage }));
        setStatus('Message saved in this browser.');
      }
      succeeded = true;
      setForm({ name: '', message: '' });
      setComposerOpen(false);
    } catch (error) {
      setStatus(getGuestbookError(error, 'Message could not be submitted. Please retry.'));
    } finally {
      if (usedCaptcha) {
        resetCaptcha();
        if (!succeeded && (await hasGuestbookSession())) setHasSession(true);
      }
      setBusyId('');
    }
  }

  async function submitLike(entryId, token) {
    if (busyId) return;
    const usedCaptcha = remote && !hasSession && Boolean(token);
    let succeeded = false;
    setBusyId(`like:${entryId}`);
    setStatus('');
    try {
      await toggleRemoteLike(entryId, token);
      await reloadRemote();
      succeeded = true;
    } catch (error) {
      setStatus(getGuestbookError(error, 'Like could not be updated. Please retry.', 'Please wait a moment before updating this like.'));
    } finally {
      if (usedCaptcha) {
        resetCaptcha();
        if (!succeeded && (await hasGuestbookSession())) setHasSession(true);
      }
      setBusyId('');
    }
  }

  async function handleLike(entryId) {
    if (busyId) return;
    if (!remote) {
      setMessages((items) => toggleLike(items, entryId));
      return;
    }

    if (!hasSession && !captchaToken) {
      const next = pendingLikeId === entryId ? null : entryId;
      setPendingLikeId(next);
      setStatus(next ? 'Complete the spam verification to like this message.' : '');
      return;
    }

    await submitLike(entryId, captchaToken);
  }

  function handleLikeVerify(token) {
    if (!token || !pendingLikeId || busyId) return;
    const targetId = pendingLikeId;
    setPendingLikeId(null);
    submitLike(targetId, token);
  }

  async function handleReplySubmit(event, entryId) {
    event.preventDefault();
    if (busyId) return;
    const draft = (replyDrafts[entryId] ?? '').trim();
    if (!draft || draft.length > 220) {
      setStatus('Reply must contain 1 to 220 characters.');
      return;
    }
    setBusyId(`reply:${entryId}`);
    setStatus('');

    try {
      await submitOwnerReply(entryId, draft);
      setReplyDrafts((drafts) => {
        const next = { ...drafts };
        delete next[entryId];
        return next;
      });
      setReplyTo(null);
      await reloadRemote();
      setStatus('Reply published.');
    } catch {
      setStatus('Reply could not be published. Please retry.');
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(entryId) {
    if (busyId) return;
    setBusyId(`delete:${entryId}`);
    try {
      await moderateGuestbookEntry(entryId, 'delete');
      await reloadRemote();
      setStatus('Message deleted.');
    } catch {
      setStatus('Message could not be deleted. Please retry.');
    } finally {
      setBusyId('');
    }
  }

  async function handleOwnerSignOut() {
    if (busyId) return;
    setBusyId('signout');
    try {
      await signOutOwner();
      setIsOwner(false);
      await reloadRemote();
      setStatus('Owner session ended.');
    } catch {
      setStatus('Could not sign out. Please retry.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <section ref={sectionRef} className={embedded ? 'guestbook' : 'page-shell guestbook'}>
      <div className="guestbook-heading">
        {!embedded && <h1 className="page-title">guestbook</h1>}
        <span>{messages.length} messages</span>
      </div>
      <p className="guestbook-subtitle">leave a message! i'd love to hear from you.</p>

      {isOwner && (
        <div className="guestbook-owner-session">
          <span>owner session</span>
          <button className="guestbook-text-button soft-link" type="button" onClick={handleOwnerSignOut} disabled={Boolean(busyId)}>
            <LogOut aria-hidden="true" /> logout
          </button>
        </div>
      )}

      {loading && <p className="guestbook-state">Loading guestbook...</p>}
      {unavailable && <p className="guestbook-state">Guestbook is temporarily unavailable.</p>}

      {!unavailable && (
        <div className="guestbook-list">
          {messages.map((message) => (
            <article key={message.id} className="guestbook-entry">
              <MessageHeader
                item={message}
                onLike={() => handleLike(message.id)}
                disabled={Boolean(busyId)}
              />
              <p className="guestbook-message">{message.message}</p>
              {message.ownerLiked && <p className="guestbook-owner-like">♥ liked by caur</p>}
              {remote && !hasSession && pendingLikeId === message.id && (
                <LikeVerification
                  onVerify={handleLikeVerify}
                  resetKey={captchaReset}
                  onCancel={() => {
                    setPendingLikeId(null);
                    setStatus('');
                  }}
                />
              )}

              {message.replies.length > 0 && (
                <div className="guestbook-replies">
                  {message.replies.map((item) => (
                    <div key={item.id}>
                      <MessageHeader
                        item={item}
                        onLike={() => handleLike(item.id)}
                        disabled={Boolean(busyId)}
                      />
                      <p className="guestbook-message">{item.message}</p>
                      {item.ownerLiked && <p className="guestbook-owner-like">♥ liked by caur</p>}
                      {remote && !hasSession && pendingLikeId === item.id && (
                        <LikeVerification
                          onVerify={handleLikeVerify}
                          resetKey={captchaReset}
                          onCancel={() => {
                            setPendingLikeId(null);
                            setStatus('');
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {isOwner && (
                <div className="guestbook-owner-actions">
                  <button className="guestbook-text-button soft-link" type="button" onClick={() => setReplyTo(replyTo === message.id ? null : message.id)}>
                    <MessageCircle aria-hidden="true" /> reply
                  </button>
                  <button className="guestbook-text-button guestbook-delete soft-link" type="button" onClick={() => handleDelete(message.id)} disabled={Boolean(busyId)}>
                    <Trash2 aria-hidden="true" /> delete
                  </button>
                </div>
              )}

              {isOwner && replyTo === message.id && (
                <form className="guestbook-form guestbook-reply-form" onSubmit={(event) => handleReplySubmit(event, message.id)}>
                  <label className="field">
                    <span>Reply as caur</span>
                    <textarea
                      value={replyDrafts[message.id] ?? ''}
                      maxLength="220"
                      required
                      onChange={(event) =>
                        setReplyDrafts((drafts) => ({ ...drafts, [message.id]: event.target.value }))
                      }
                    />
                  </label>
                  <button className="command-button" type="submit" disabled={Boolean(busyId)}>
                    send reply <Send aria-hidden="true" />
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}

      {!unavailable && (
        <>
          <button
            className="command-button guestbook-composer-toggle"
            type="button"
            aria-expanded={composerOpen}
            aria-controls="guestbook-message-form"
            onClick={() => {
              setPendingLikeId(null);
              setComposerOpen((open) => !open);
            }}
          >
            {composerOpen ? 'close message form' : 'leave a message'}
            <ChevronDown aria-hidden="true" />
          </button>

          {composerOpen && (
            <form id="guestbook-message-form" className="guestbook-form" onSubmit={handleMessageSubmit}>
              <label className="field">
                <span>Name</span>
                <input value={form.name} minLength="2" maxLength="40" required onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <label className="field">
                <span>Message</span>
                <textarea value={form.message} maxLength="280" required onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </label>
              {remote && !hasSession && !pendingLikeId && <TurnstileChallenge onVerify={setCaptchaToken} resetKey={captchaReset} />}
              <button className="command-button" type="submit" disabled={Boolean(busyId) || (remote && !hasSession && !captchaToken)}>
                send message <Send aria-hidden="true" />
              </button>
            </form>
          )}
        </>
      )}

      <p className="form-status" aria-live="polite">{status}</p>
    </section>
  );
}

function LikeVerification({ onVerify, resetKey, onCancel }) {
  return (
    <div className="guestbook-verify">
      <TurnstileChallenge onVerify={onVerify} resetKey={resetKey} />
      <button className="guestbook-text-button soft-link" type="button" onClick={onCancel}>
        cancel
      </button>
    </div>
  );
}

function MessageHeader({ item, onLike, disabled }) {
  return (
    <div className="guestbook-header">
      <div>
        <p>
          {item.name}
          {item.authorRole === 'owner' && <span className="guestbook-owner-badge">owner</span>}
        </p>
        <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
      </div>
      {onLike && (
        <button className="guestbook-like soft-link" onClick={onLike} type="button" disabled={disabled} aria-label={`${item.liked ? 'Unlike' : 'Like'} message by ${item.name}`}>
          <Heart className={`h-4 w-4 ${item.liked ? 'fill-current text-[var(--accent-warm)]' : ''}`} />
          {item.likes}
        </button>
      )}
    </div>
  );
}

function formatDate(value) {
  if (typeof value !== 'string' || !value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

function getGuestbookError(error, fallback, rateLimitMessage = 'Please wait before sending another message.') {
  if (error?.code === 'captcha_required') return 'Complete the spam verification before continuing.';
  if (error?.code === 'P0001') return rateLimitMessage;
  if (error?.code === '22023') return 'Please check the name and message length.';
  return fallback;
}

function readMessages() {
  try {
    return parseStoredMessages(localStorage.getItem(STORAGE_KEY));
  } catch {
    return parseStoredMessages(null);
  }
}
