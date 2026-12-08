import { useState, useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_KEY = 'onset_waitlist_registration';
const SYNC_EVENT = 'onset:waitlist-change';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function readSavedSignup() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSavedSignup(record) {
  try {
    if (record) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: record }));
  }
}

function Spinner() {
  return (
    <span
      className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-current border-t-transparent opacity-75"
      aria-hidden="true"
    />
  );
}

function ErrorMessage({ id, error, errorLabel, className = '' }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
          className={`flex items-start gap-2 text-sm text-negative ${className}`}
        >
          <svg
            role="img"
            aria-label={errorLabel}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4.5M12 16h.01" />
          </svg>
          <span>{error}</span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export default function WaitlistForm({ compact = false, defaultPersona = 'developer' }) {
  const { t, i18n } = useTranslation();
  const uid = useId();
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [role, setRole] = useState(defaultPersona);
  const [device, setDevice] = useState('appleWatch');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(() => readSavedSignup());
  const [copied, setCopied] = useState(false);

  const emailId = `${uid}-email`;
  const hintId = `${uid}-hint`;
  const errorId = `${uid}-error`;
  const headingId = `${uid}-heading`;

  // Sync across Hero and Footer instances in real time
  useEffect(() => {
    const handleSync = (e) => {
      setSubmittedData(e.detail ?? readSavedSignup());
    };
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setSubmittedData(readSavedSignup());
      }
    };
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const getValidationError = (val) => {
    const trimmed = val.trim();
    if (!trimmed) return t('waitlist.validation.emptyEmail');
    if (!EMAIL_RE.test(trimmed.toLowerCase())) return t('waitlist.validation.invalidEmail');
    return '';
  };

  const onEmailChange = (e) => {
    const next = e.target.value;
    setEmail(next);
    setHasInteracted(true);
    // Clear existing error immediately once input becomes valid
    if (error && !getValidationError(next)) {
      setError('');
    }
  };

  const onEmailBlur = () => {
    if (!hasInteracted) return;
    const msg = getValidationError(email);
    if (msg) setError(msg);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setHasInteracted(true);

    const validationMsg = getValidationError(email);
    if (validationMsg) {
      setError(validationMsg);
      emailInputRef.current?.focus();
      return;
    }

    setError('');
    setIsSubmitting(true);

    const payload = {
      email: email.trim().toLowerCase(),
      role: compact ? null : role,
      device: compact ? null : device,
      lang: i18n.language || 'en',
      website,
    };

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        setError(t('waitlist.validation.serverError'));
        emailInputRef.current?.focus();
        setIsSubmitting(false);
        return;
      }

      const record = {
        email: payload.email,
        role: payload.role,
        device: payload.device,
        delivery: data.delivery || 'sent',
        timestamp: new Date().toISOString(),
      };
      writeSavedSignup(record);
      setSubmittedData(record);
    } catch {
      // Offline fallback (e.g. static file preview with no API server)
      const record = {
        email: payload.email,
        role: payload.role,
        device: payload.device,
        delivery: 'simulated',
        timestamp: new Date().toISOString(),
      };
      writeSavedSignup(record);
      setSubmittedData(record);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopy = () => {
    const shareUrl = `${window.location.origin}/?ref=waitlist`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleReset = () => {
    writeSavedSignup(null);
    setSubmittedData(null);
    setEmail('');
    setHasInteracted(false);
    setError('');
  };

  // Success state
  if (submittedData) {
    const isSent = submittedData.delivery === 'sent';
    return (
      <div
        className={`rounded-2xl border border-line bg-card/95 text-left backdrop-blur-sm ${
          compact ? 'p-5' : 'mx-auto max-w-xl p-6 sm:p-8'
        }`}
        role="status"
      >
        <div className="flex items-start gap-3">
          <svg
            className="mt-1 shrink-0 text-positive"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <div className="min-w-0 flex-1">
            <h3 className={`${compact ? 'text-base font-medium' : 'font-display text-[28px] leading-tight'} text-ink`}>
              {t('waitlist.successTitle')}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
              {isSent
                ? t('waitlist.successEmailSent', { email: submittedData.email })
                : t('waitlist.successSimulated', { email: submittedData.email })}
            </p>
            {isSent && (
              <p className="mt-1.5 text-xs text-ink-3">{t('waitlist.resendNote')}</p>
            )}
            {!compact && submittedData.role && (
              <p className="mt-3 text-xs text-ink-3">
                {t(`waitlist.roles.${submittedData.role}`)}
                {submittedData.device ? ` — ${t(`waitlist.devices.${submittedData.device}`)}` : ''}
              </p>
            )}
          </div>
        </div>

        <div
          className={`mt-5 border-t border-line pt-4 ${
            compact
              ? 'flex flex-wrap items-center justify-between gap-3'
              : 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
          }`}
        >
          {!compact && <p className="text-xs text-ink-3">{t('waitlist.sharePrompt')}</p>}
          <div className={`flex flex-wrap items-center gap-3 ${compact ? 'w-full justify-between' : ''}`}>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-raised px-3 text-xs font-medium text-ink ring-1 ring-line-strong transition-colors duration-150 hover:bg-[#222735]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{copied ? t('waitlist.linkCopied') : t('waitlist.copyLink')}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-9 px-1 text-xs text-ink-3 transition-colors duration-150 hover:text-ink"
            >
              {t('waitlist.resetForm')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const submitLabel = isSubmitting ? (
    <>
      <Spinner />
      <span>{t('waitlist.submitting')}</span>
    </>
  ) : (
    <span>{t('waitlist.submitButton')}</span>
  );

  const honeypotField = (
    <div className="visually-hidden" aria-hidden="true">
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-label="Leave empty"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />
    </div>
  );

  // Compact hero form
  if (compact) {
    return (
      <form action="/api/waitlist" method="POST" onSubmit={handleSubmit} noValidate aria-label={t('waitlist.title')}>
        {honeypotField}
        <label htmlFor={emailId} className="visually-hidden">
          {t('waitlist.emailLabel')}
        </label>
        <div
          className={`flex flex-col gap-1.5 rounded-xl bg-card/85 p-1.5 ring-1 backdrop-blur-md transition-shadow duration-150 sm:flex-row ${
            error ? 'ring-negative/75' : 'ring-line-strong focus-within:ring-lamp/65'
          }`}
        >
          <input
            ref={emailInputRef}
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            value={email}
            onChange={onEmailChange}
            onBlur={onEmailBlur}
            placeholder={t('waitlist.emailPlaceholder')}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            className="min-h-11 w-full flex-1 bg-transparent px-3.5 text-base text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-lamp px-5 text-[15px] font-medium text-lamp-ink transition-[background-color,transform] duration-150 hover:bg-lamp-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitLabel}
          </button>
        </div>
        <ErrorMessage
          id={errorId}
          error={error}
          errorLabel={t('waitlist.validation.errorLabel')}
          className="mt-2 pl-2"
        />
      </form>
    );
  }

  // Full footer form with native accessible radio groups
  const describedBy = [hintId, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <form
      id="waitlist-form"
      action="/api/waitlist"
      method="POST"
      aria-labelledby={headingId}
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-xl rounded-2xl border border-line bg-card p-6 text-left sm:p-8"
    >
      {honeypotField}

      <h2 id={headingId} className="font-display text-[32px] leading-[1.12] tracking-[-0.015em] text-ink">
        {t('waitlist.title')}
      </h2>
      <p className="mt-3 leading-relaxed text-ink-2">{t('waitlist.subtitle')}</p>

      <fieldset className="mt-8">
        <legend className="mb-2.5 text-sm font-medium text-ink">{t('waitlist.roleLabel')}</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {['developer', 'shiftWorker', 'biohacker', 'other'].map((item) => {
            const radioId = `${uid}-role-${item}`;
            const checked = role === item;
            return (
              <label
                key={item}
                htmlFor={radioId}
                className={`relative flex min-h-11 cursor-pointer items-center justify-between rounded-lg px-3.5 py-2 text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lamp ${
                  checked
                    ? 'bg-raised text-ink ring-1 ring-line-strong'
                    : 'text-ink-2 ring-1 ring-line hover:bg-raised/55 hover:text-ink'
                }`}
              >
                <input
                  id={radioId}
                  type="radio"
                  name="role"
                  value={item}
                  checked={checked}
                  onChange={() => setRole(item)}
                  className="visually-hidden"
                />
                <span>{t(`waitlist.roles.${item}`)}</span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                    checked ? 'bg-lamp' : 'border border-line-strong bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-2.5 text-sm font-medium text-ink">{t('waitlist.deviceLabel')}</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {['appleWatch', 'nightstand', 'mattress'].map((id) => {
            const radioId = `${uid}-device-${id}`;
            const checked = device === id;
            return (
              <label
                key={id}
                htmlFor={radioId}
                className={`relative flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3.5 py-2 text-sm transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lamp ${
                  checked
                    ? 'bg-raised text-ink ring-1 ring-line-strong'
                    : 'text-ink-2 ring-1 ring-line hover:bg-raised/55 hover:text-ink'
                }`}
              >
                <input
                  id={radioId}
                  type="radio"
                  name="device"
                  value={id}
                  checked={checked}
                  onChange={() => setDevice(id)}
                  className="visually-hidden"
                />
                <span>{t(`waitlist.devices.${id}`)}</span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                    checked ? 'bg-lamp' : 'border border-line-strong bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-7">
        <label htmlFor={emailId} className="block text-sm font-medium text-ink">
          {t('waitlist.emailLabel')}
        </label>
        <span id={hintId} className="mt-0.5 block text-xs text-ink-3">
          {t('waitlist.emailHint')}
        </span>

        <input
          ref={emailInputRef}
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          value={email}
          onChange={onEmailChange}
          onBlur={onEmailBlur}
          placeholder={t('waitlist.emailPlaceholder')}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`mt-2 min-h-12 w-full rounded-lg bg-deep px-4 text-base text-ink ring-1 placeholder:text-ink-3 focus:outline-none ${
            error ? 'ring-negative/80' : 'ring-line-strong focus:ring-lamp/70'
          }`}
        />

        <ErrorMessage
          id={errorId}
          error={error}
          errorLabel={t('waitlist.validation.errorLabel')}
          className="mt-2"
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-lamp px-5 text-[15px] font-medium text-lamp-ink transition-[background-color,transform] duration-150 hover:bg-lamp-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitLabel}
        </button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-3">{t('waitlist.privacyNote')}</p>
    </form>
  );
}
