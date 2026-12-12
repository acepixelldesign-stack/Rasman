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
  normalizeDigits,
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

  const activeContact =
    method === 'phone' ? normalizeDigits(phone).trim() : email.trim();

  const handleSendCode = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed =
      method === 'phone'
        ? authPhoneSchema.safeParse({ phone: normalizeDigits(phone) })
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
    const code = normalizeDigits(otpDigits.join(''));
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
    const digitsOnly = normalizeDigits(raw).replace(/\D/g, '');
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
      {phase === 'contact' ? (
        <div className="mx-auto my-auto flex w-full max-w-[920px] flex-col desktop:flex-row desktop:items-center desktop:justify-center desktop:gap-16 desktop-wide:gap-24">
          {/* Animated Architectural Sketch Logo — Centered Split Placement (Left in Persian RTL, Right in English LTR) */}
          <div className="order-1 flex shrink-0 items-center justify-center pb-6 desktop:order-2 desktop:pb-0">
            <div className="relative flex h-[144px] aspect-[949/1024] shrink-0 items-center justify-center sm:h-[164px] desktop:h-[380px] desktop:w-auto">
              <RasmanAnimatedSketchLogo
                showProgress={false}
                durationMs={3400}
                className="h-full w-auto"
              />
            </div>
          </div>

          {/* Narrowed Auth Form Column (Logical Start: Right in Persian RTL, Left in English LTR) */}
          <div className="order-2 w-full space-y-7 desktop:order-1 desktop:w-[380px] desktop:max-w-[380px] desktop:flex-none desktop:space-y-8">
            <header className="space-y-2.5 text-start">
              <h1 className="text-[clamp(1.375rem,4.2vw,2rem)] font-light leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] rtl:leading-[1.4] rtl:tracking-normal">
                {dict.auth.title}
              </h1>
              <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)] desktop:text-[14px]">
                {dict.auth.subtitle}
              </p>
            </header>

            <div className="space-y-6">
              {/* Inline Start-Aligned Underline Tabs */}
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
                      onChange={(e) => setPhone(normalizeDigits(e.target.value))}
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
              <div className="border-t border-[var(--grid-line)] pt-5">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      finalizeAuth('phone', PANEL_DEMO_ACCOUNTS.existingPhone)
                    }
                    className={cn(
                      PANEL_SECONDARY_BTN_CLASS,
                      'w-full justify-center px-3'
                    )}
                  >
                    <span>{dict.auth.demoExistingBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => finalizeAuth('phone', '09128889900')}
                    className={cn(
                      PANEL_SECONDARY_BTN_CLASS,
                      'w-full justify-center px-3'
                    )}
                  >
                    <span>{dict.auth.demoNewBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* OTP Verification Phase: Centered on Page, Zero Sketch Logo, Bottom-Border-Only Inputs */
        <div className="mx-auto my-auto w-full max-w-[380px] space-y-7">
          <form onSubmit={handleVerifyOtp} className="space-y-7" noValidate>
            <div className="space-y-2 text-start">
              <h1 className="text-[clamp(1.25rem,3vw,1.625rem)] font-light leading-[1.3] text-[var(--ink-primary)]">
                {dict.auth.otpTitle}
              </h1>
              <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
                {dict.auth.otpSubtitlePrefix}{' '}
                <span
                  dir="ltr"
                  className="bidi-isolate font-medium tabular-nums text-[var(--ink-primary)]"
                >
                  {activeContact}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setPhase('contact');
                  setErrors({});
                }}
                className="inline-block cursor-pointer pt-0.5 text-[12px] font-medium text-[var(--ink-secondary)] underline underline-offset-4 transition-colors hover:text-[var(--ink-primary)]"
              >
                {dict.auth.changeContact}
              </button>
            </div>

            {/* 5-Digit Bottom-Border-Only OTP Inputs */}
            <div className="space-y-2.5">
              <div
                dir="ltr"
                className="grid grid-cols-5 gap-3"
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
                      'h-12 w-full rounded-none border-0 border-b border-[var(--grid-line)] bg-transparent text-center text-[20px] font-medium tabular-nums text-[var(--ink-primary)]',
                      'transition-colors duration-150 focus:border-b-[var(--ink-primary)] focus:outline-none',
                      digit && 'border-b-[var(--ink-primary)]'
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

            {/* Centered Countdown / Resend Action Below Inputs */}
            <div className="flex items-center justify-center text-[13px]">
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
                    setErrors({});
                  }}
                  className="cursor-pointer font-medium text-[var(--ink-primary)] underline underline-offset-4 transition-colors hover:text-[var(--brand-primary)]"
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
        </div>
      )}
    </div>
  );
}
