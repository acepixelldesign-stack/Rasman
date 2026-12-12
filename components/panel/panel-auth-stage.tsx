'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  Smartphone,
} from 'lucide-react';
import { useAppContext } from '@/components/providers/app-provider';
import {
  PANEL_DEMO_ACCOUNTS,
  PANEL_ROUTES,
} from '@/lib/panel/config/roles';
import { getPanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import {
  authEmailSchema,
  authOtpSchema,
  authPhoneSchema,
  extractZodFieldErrors,
  type ValidationErrorKey,
} from '@/lib/panel/schemas/panel-schemas';
import {
  completePanelAuth,
  type AuthMethod,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_PRIMARY_BTN_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelField,
} from '@/components/panel/panel-ui';
import { RasmanAnimatedSketchLogo } from '@/components/motion/rasman-animated-sketch-logo';
import { cn } from '@/lib/utils';

type AuthPhase = 'contact' | 'otp';

export function PanelAuthStage() {
  const { locale, isRtl, setUserProfile } = useAppContext();
  const dict = getPanelDictionary(locale);
  const router = useRouter();

  const [method, setMethod] = useState<AuthMethod>('phone');
  const [phase, setPhase] = useState<AuthPhase>('contact');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(PANEL_DEMO_ACCOUNTS.otpLength).fill('')
  );
  const [countdown, setCountdown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, ValidationErrorKey>>({});

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;

  useEffect(() => {
    if (phase !== 'otp' || countdown <= 0) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, countdown]);

  const activeContact = method === 'phone' ? phone.trim() : email.trim();

  const handleSendCode = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed =
      method === 'phone'
        ? authPhoneSchema.safeParse({ phone })
        : authEmailSchema.safeParse({ email });

    if (!parsed.success) {
      setErrors(extractZodFieldErrors(parsed.error));
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setPhase('otp');
      setCountdown(PANEL_DEMO_ACCOUNTS.resendSeconds);
      setOtpDigits(Array(PANEL_DEMO_ACCOUNTS.otpLength).fill(''));
      window.setTimeout(() => otpInputRefs.current[0]?.focus(), 40);
    }, 260);
  };

  const finalizeAuth = (targetMethod: AuthMethod, contact: string) => {
    const result = completePanelAuth({ method: targetMethod, contact });
    setUserProfile({
      firstName: result.isExistingUser ? 'سهراب' : 'کاربر',
      lastName: result.isExistingUser ? 'محمدی' : 'رسمان',
      birthDate: '1992-01-01',
      accountType: 'individual',
      userRole: 'client',
      phone: targetMethod === 'phone' ? contact : '09120000000',
    });
    router.push(
      result.isExistingUser ? PANEL_ROUTES.dashboard : PANEL_ROUTES.roleSelect
    );
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    const code = otpDigits.join('');
    const parsed = authOtpSchema.safeParse({ otp: code });
    if (!parsed.success || code !== PANEL_DEMO_ACCOUNTS.otpCode) {
      setErrors({ otp: 'invalidOtp' });
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      finalizeAuth(method, activeContact);
    }, 240);
  };

  const handleOtpInput = (idx: number, raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '');
    if (!digitsOnly) {
      setOtpDigits((prev) => prev.map((d, i) => (i === idx ? '' : d)));
      return;
    }

    if (digitsOnly.length > 1) {
      const split = digitsOnly
        .slice(0, PANEL_DEMO_ACCOUNTS.otpLength)
        .split('');
      setOtpDigits((prev) => prev.map((_, i) => split[i] ?? ''));
      const nextFocus = Math.min(
        split.length,
        PANEL_DEMO_ACCOUNTS.otpLength - 1
      );
      otpInputRefs.current[nextFocus]?.focus();
      return;
    }

    setOtpDigits((prev) => prev.map((d, i) => (i === idx ? digitsOnly : d)));
    if (idx < PANEL_DEMO_ACCOUNTS.otpLength - 1) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  const appleLineInputClass =
    'h-11 w-full rounded-none border-0 border-b border-[var(--grid-line)] bg-transparent px-0 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-200 focus:border-b-[var(--ink-primary)] focus:outline-none';

  return (
    <div
      data-panel-surface=""
      className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))] w-full flex-col px-4 py-6 desktop:px-10 desktop:py-8"
    >
      <div className="flex w-full flex-col desktop:my-auto desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-12">
        {/* Animated Architectural Sketch Logo — Exact Hamburger Menu Placement & Sizing (Left in Persian RTL, Right in English LTR) */}
        <div className="order-1 flex shrink-0 items-center justify-center pb-6 desktop:order-2 desktop:flex-1 desktop:pb-0">
          <div className="relative flex h-[144px] aspect-[949/1024] shrink-0 items-center justify-center sm:h-[164px] desktop:h-[416px] desktop:w-auto">
            <RasmanAnimatedSketchLogo
              showProgress={false}
              durationMs={3400}
              className="h-full w-auto"
            />
          </div>
        </div>

        {/* Auth Form Column (Logical Start: Right in Persian RTL, Left in English LTR) */}
        <div className="order-2 w-full space-y-7 desktop:order-1 desktop:max-w-[460px] desktop:flex-1 desktop:space-y-8">
          {/* Title & Subtitle stacked cleanly above the login form */}
          <header className="space-y-2.5 text-start">
            <h1 className="text-[clamp(1.375rem,4.2vw,2.15rem)] font-light leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.4] rtl:tracking-normal">
              {dict.auth.title}
            </h1>
            <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)] desktop:text-[14px]">
              {dict.auth.subtitle}
            </p>
          </header>

        {/* Clean Borderless Form Stage */}
        <div className="space-y-6">
          {phase === 'contact' ? (
            <>
              {/* Inline Start-Aligned Underline Tabs (Zero Horizontal Padding, Brand-Green Active Indicator & Text) */}
              <div
                role="tablist"
                className="flex items-center justify-start gap-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={method === 'phone'}
                  onClick={() => {
                    setMethod('phone');
                    setErrors({});
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-start gap-2 border-b-2 px-0 pb-2.5 text-start text-[14px] transition-colors',
                    method === 'phone'
                      ? 'border-[var(--brand-primary)] font-medium text-[var(--brand-primary)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  )}
                >
                  <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{dict.auth.phoneTab}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={method === 'email'}
                  onClick={() => {
                    setMethod('email');
                    setErrors({});
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-start gap-2 border-b-2 px-0 pb-2.5 text-start text-[14px] transition-colors',
                    method === 'email'
                      ? 'border-[var(--brand-primary)] font-medium text-[var(--brand-primary)]'
                      : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                  )}
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="whitespace-nowrap">{dict.auth.emailTab}</span>
                </button>
              </div>

              <form onSubmit={handleSendCode} className="space-y-6" noValidate>
                {method === 'phone' ? (
                  <PanelField
                    id="panel-auth-phone"
                    label={dict.auth.phoneLabel}
                    required
                    errorKey={errors.phone}
                    validationDict={dict.validation}
                  >
                    <input
                      id="panel-auth-phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={dict.auth.phonePlaceholder}
                      className={cn(
                        appleLineInputClass,
                        'bidi-isolate tabular-nums'
                      )}
                    />
                  </PanelField>
                ) : (
                  <PanelField
                    id="panel-auth-email"
                    label={dict.auth.emailLabel}
                    required
                    errorKey={errors.email}
                    validationDict={dict.validation}
                  >
                    <input
                      id="panel-auth-email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={dict.auth.emailPlaceholder}
                      className={cn(appleLineInputClass, 'bidi-isolate')}
                    />
                  </PanelField>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={cn(PANEL_PRIMARY_BTN_CLASS, 'w-full')}
                >
                  <span>{dict.auth.sendCodeCta}</span>
                  <ForwardIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </form>

              {/* Quick Demo Buttons directly below Send Code button */}
              <div className="space-y-2.5 border-t border-[var(--grid-line)] pt-5 text-start">
                <p className="text-[12px] font-medium text-[var(--ink-muted)]">
                  {dict.auth.demoHintTitle}
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      finalizeAuth('phone', PANEL_DEMO_ACCOUNTS.existingPhone)
                    }
                    className={cn(
                      PANEL_SECONDARY_BTN_CLASS,
                      'h-auto min-h-[40px] w-full justify-between py-2.5 text-start whitespace-normal'
                    )}
                  >
                    <span>{dict.auth.demoExistingBtn}</span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => finalizeAuth('phone', '09128889900')}
                    className={cn(
                      PANEL_SECONDARY_BTN_CLASS,
                      'h-auto min-h-[40px] w-full justify-between py-2.5 text-start whitespace-normal'
                    )}
                  >
                    <span>{dict.auth.demoNewBtn}</span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6" noValidate>
              <div className="space-y-1.5 text-start">
                <h2 className="text-[18px] font-medium text-[var(--ink-primary)]">
                  {dict.auth.otpTitle}
                </h2>
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  {dict.auth.otpSubtitlePrefix}{' '}
                  <span
                    dir="ltr"
                    className="bidi-isolate font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {activeContact}
                  </span>
                </p>
                <p className="text-[12px] tabular-nums text-[var(--ink-muted)]">
                  {dict.auth.otpHint}
                </p>
              </div>

              {/* 5-Digit OTP Input Boxes (Never turn green when filled, matched border color) */}
              <div className="space-y-2">
                <div
                  dir="ltr"
                  className="grid grid-cols-5 gap-2.5"
                  aria-label={dict.auth.otpTitle}
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={PANEL_DEMO_ACCOUNTS.otpLength}
                      value={digit}
                      onChange={(e) => handleOtpInput(idx, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !digit && idx > 0) {
                          otpInputRefs.current[idx - 1]?.focus();
                        }
                      }}
                      className={cn(
                        'h-12 w-full rounded-[4px] border border-[var(--grid-line)] bg-[var(--bg-canvas)] text-center text-[18px] font-medium tabular-nums text-[var(--ink-primary)]',
                        'transition-colors duration-150 focus:border-[var(--ink-primary)] focus:outline-none',
                        digit && 'border-[var(--ink-primary)]'
                      )}
                    />
                  ))}
                </div>
                {errors.otp ? (
                  <p
                    role="alert"
                    className="text-start text-[12px] text-red-600 dark:text-red-400"
                  >
                    {dict.validation[errors.otp]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    setPhase('contact');
                    setErrors({});
                  }}
                  className="cursor-pointer text-[var(--ink-secondary)] underline-offset-4 hover:text-[var(--ink-primary)] hover:underline"
                >
                  {dict.auth.changeContact}
                </button>

                {countdown > 0 ? (
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {dict.auth.resendIn} {countdown} {dict.auth.secondsSuffix}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCountdown(PANEL_DEMO_ACCOUNTS.resendSeconds);
                      setOtpDigits(Array(PANEL_DEMO_ACCOUNTS.otpLength).fill(''));
                    }}
                    className="cursor-pointer font-medium text-[var(--ink-primary)] underline-offset-4 hover:underline"
                  >
                    {dict.auth.resendCta}
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={cn(PANEL_PRIMARY_BTN_CLASS, 'w-full')}
              >
                <span>{dict.auth.verifyCta}</span>
                <ForwardIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
