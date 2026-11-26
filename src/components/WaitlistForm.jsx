import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

const STORAGE_KEY = 'onset_waitlist_registration';

function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-current border-t-transparent opacity-70" aria-hidden="true" />;
}

function ErrorText({ error, className = '' }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
          className={`text-sm text-negative ${className}`}
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export default function WaitlistForm({ compact = false, defaultPersona = 'developer' }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(defaultPersona);
  const [device, setDevice] = useState('nightstand');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setSubmittedData(JSON.parse(saved));
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val).toLowerCase());

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError(t('waitlist.validation.emptyEmail'));
      return;
    }
    if (!validateEmail(email.trim())) {
      setError(t('waitlist.validation.invalidEmail'));
      return;
    }

    setIsSubmitting(true);

    // Simulated submission until a real endpoint exists
    setTimeout(() => {
      const record = {
        email: email.trim(),
        role,
        device,
        timestamp: new Date().toISOString(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch {
        // localStorage unavailable
      }
      setSubmittedData(record);
      setIsSubmitting(false);
    }, 900);
  };

  const handleCopy = () => {
    const shareUrl = `${window.location.origin}/?ref=waitlist`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setSubmittedData(null);
    setEmail('');
    setError('');
  };

  const onEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError('');
  };

  // Success
  if (submittedData) {
    return (
      <div
        className={`rounded-2xl border border-line bg-card text-left ${compact ? 'p-5' : 'mx-auto max-w-xl p-6 sm:p-8'}`}
        role="status"
      >
        <div className="flex items-start gap-3">
          <svg className="mt-1 shrink-0 text-positive" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <div className="min-w-0 flex-1">
            <h3 className={`${compact ? 'text-base font-medium' : 'font-display text-[28px] leading-tight'} text-ink`}>
              {t('waitlist.successTitle')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">
              {t('waitlist.successSubtitle', { email: submittedData.email })}
            </p>
            {!compact && (
              <p className="mt-4 text-sm text-ink-3">{t(`waitlist.roles.${submittedData.role}`)}</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-3">{t('waitlist.sharePrompt')}</p>
          <div className="flex items-center gap-4">
            <button
              onClick={handleCopy}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-raised px-3 text-sm text-ink ring-1 ring-line-strong transition-colors duration-150 hover:bg-[#222735]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              {copied ? t('waitlist.linkCopied') : t('waitlist.copyLink')}
            </button>
            <button onClick={handleReset} className="text-sm text-ink-3 transition-colors duration-150 hover:text-ink">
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

  // Compact (hero)
  if (compact) {
    return (
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-1 rounded-xl bg-card/80 p-1 ring-1 ring-line-strong backdrop-blur-sm transition-shadow duration-150 focus-within:ring-lamp/50 sm:flex-row">
          <label htmlFor="hero-email" className="sr-only">
            {t('waitlist.emailPlaceholder')}
          </label>
          <input
            id="hero-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={onEmailChange}
            placeholder={t('waitlist.emailPlaceholder')}
            aria-invalid={!!error}
            className="h-11 w-full flex-1 bg-transparent px-4 text-[15px] text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-lamp px-5 text-[15px] font-medium text-lamp-ink transition-[background-color,transform] duration-150 hover:bg-lamp-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitLabel}
          </button>
        </div>
        <ErrorText error={error} className="mt-2 pl-4" />
      </form>
    );
  }

  // Full form (footer)
  const chip = (on) =>
    `flex h-10 items-center justify-between rounded-lg px-3 text-left text-sm transition-colors duration-150 ${
      on ? 'bg-raised text-ink ring-1 ring-line-strong' : 'text-ink-2 ring-1 ring-line hover:bg-raised/60 hover:text-ink'
    }`;

  return (
    <form
      id="waitlist-form"
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-xl rounded-2xl border border-line bg-card p-6 text-left sm:p-8"
    >
      <h2 className="font-display text-[32px] leading-[1.15] tracking-[-0.01em] text-ink">{t('waitlist.title')}</h2>
      <p className="mt-3 leading-relaxed text-ink-2">{t('waitlist.subtitle')}</p>

      <fieldset className="mt-8">
        <legend className="mb-2 text-sm text-ink-2">{t('waitlist.roleLabel')}</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {['developer', 'shiftWorker', 'biohacker', 'other'].map((item) => (
            <button key={item} type="button" aria-pressed={role === item} onClick={() => setRole(item)} className={chip(role === item)}>
              <span>{t(`waitlist.roles.${item}`)}</span>
              {role === item && <span className="h-1.5 w-1.5 rounded-full bg-lamp" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="mb-2 text-sm text-ink-2">{t('waitlist.deviceLabel')}</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {['nightstand', 'mattress', 'appleWatch'].map((id) => (
            <button key={id} type="button" aria-pressed={device === id} onClick={() => setDevice(id)} className={chip(device === id)}>
              <span>{t(`waitlist.devices.${id}`)}</span>
              {device === id && <span className="h-1.5 w-1.5 rounded-full bg-lamp" aria-hidden="true" />}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-8 space-y-2">
        <label htmlFor="footer-email" className="sr-only">
          {t('waitlist.emailPlaceholder')}
        </label>
        <input
          id="footer-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={onEmailChange}
          placeholder={t('waitlist.emailPlaceholder')}
          aria-invalid={!!error}
          className={`h-11 w-full rounded-lg bg-deep px-4 text-[15px] text-ink ring-1 placeholder:text-ink-3 focus:outline-none ${
            error ? 'ring-negative/70' : 'ring-line-strong focus:ring-lamp/60'
          }`}
        />
        <ErrorText error={error} className="pl-1" />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-lamp text-[15px] font-medium text-lamp-ink transition-[background-color,transform] duration-150 hover:bg-lamp-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitLabel}
        </button>
      </div>

      <p className="mt-4 text-xs text-ink-3">{t('waitlist.privacyNote')}</p>
    </form>
  );
}
