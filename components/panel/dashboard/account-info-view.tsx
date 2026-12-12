'use client';

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Camera,
  Check,
  PencilLine,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  LEGAL_ENTITY_TYPE_IDS,
  type PanelRoleId,
} from '@/lib/panel/config/roles';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import { normalizeDigits } from '@/lib/panel/schemas/panel-schemas';
import {
  updatePanelAvatar,
  updatePanelProfileDetails,
  type PanelAccountState,
} from '@/lib/panel/store/panel-store';
import {
  PANEL_INPUT_CLASS,
  PANEL_MOBILE_STICKY_ACTION_CLASS,
  PANEL_SECONDARY_BTN_CLASS,
  PanelField,
  PanelSelect,
  PanelStickySplitFooter,
  PanelTabHeader,
} from '@/components/panel/panel-ui';
import { cn } from '@/lib/utils';

interface LegalDetailRow {
  readonly key: string;
  readonly label: string;
  readonly displayValue: string;
  readonly dirLtr?: boolean;
}

function resizeAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read error'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve(src);
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

function formatMapValue(
  raw: unknown,
  optionMap?: Readonly<Record<string, string>>
): string {
  if (raw === undefined || raw === null || raw === '') return '—';
  const str = String(raw);
  return optionMap ? optionMap[str] ?? str : str;
}

function buildLegalDetailRows(
  role: PanelRoleId,
  rawData: Record<string, unknown>,
  dict: PanelDictionary
): readonly LegalDetailRow[] {
  if (rawData.entityType !== 'legal') return [];
  const f = dict.fields;
  const o = dict.options;

  if (role === 'designer') {
    return [
      { key: 'companyName', label: f.companyName, displayValue: formatMapValue(rawData.companyName) },
      { key: 'nationalId', label: f.nationalId, displayValue: formatMapValue(rawData.nationalId), dirLtr: true },
      { key: 'legalEntityType', label: f.legalEntityType, displayValue: formatMapValue(rawData.legalEntityType, o.legalEntityTypes) },
      { key: 'activityDomain', label: f.activityDomain, displayValue: formatMapValue(rawData.activityDomain) },
      { key: 'representativeName', label: f.representativeName, displayValue: formatMapValue(rawData.representativeName) },
    ];
  }

  return [
    { key: 'companyName', label: f.companyName, displayValue: formatMapValue(rawData.companyName) },
    { key: 'nationalId', label: f.nationalId, displayValue: formatMapValue(rawData.nationalId), dirLtr: true },
    { key: 'representativeName', label: f.representativeName, displayValue: formatMapValue(rawData.representativeName) },
  ];
}

function asStr(draft: Record<string, unknown>, key: string): string {
  const val = draft[key];
  return typeof val === 'string' ? val : '';
}

export function AccountInfoView({
  activeRole,
  dict,
  state,
}: {
  readonly activeRole: PanelRoleId;
  readonly dict: PanelDictionary;
  readonly state: PanelAccountState;
}) {
  const ai = dict.workspace.accountInfo;
  const f = dict.fields;
  const o = dict.options;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const rawRoleData = useMemo(
    () => (state.roleData[activeRole] ?? {}) as Record<string, unknown>,
    [state.roleData, activeRole]
  );

  const legalRows = useMemo(
    () => buildLegalDetailRows(activeRole, rawRoleData, dict),
    [activeRole, rawRoleData, dict]
  );
  const hasLegalInfo = legalRows.length > 0;

  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [fullName, setFullName] = useState(state.fullName);
  const [phone, setPhone] = useState(state.phone);
  const [email, setEmail] = useState(state.email);
  const [legalDraft, setLegalDraft] = useState<Record<string, unknown>>({});

  const setLegalField = (key: string, value: unknown) => {
    setLegalDraft((prev) => ({ ...prev, [key]: value }));
  };

  const startEditing = () => {
    setSavedNotice(false);
    setFullName(state.fullName);
    setPhone(state.phone);
    setEmail(state.email);
    setLegalDraft({
      companyName: rawRoleData.companyName ?? '',
      nationalId: rawRoleData.nationalId ?? '',
      representativeName: rawRoleData.representativeName ?? '',
      legalEntityType: rawRoleData.legalEntityType ?? '',
      activityDomain: rawRoleData.activityDomain ?? '',
    });
    setIsEditing(true);
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return;
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      updatePanelAvatar(dataUrl);
      setSavedNotice(true);
    } catch {
      // Ignore invalid image files
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const rolePatch: Record<string, unknown> = hasLegalInfo ? { ...legalDraft } : {};
    if (fullName.trim()) {
      rolePatch.fullName = fullName.trim();
    }
    if (email.trim()) {
      rolePatch.email = email.trim();
    }
    const cleanPhone = normalizeDigits(phone).trim();
    if (cleanPhone) {
      rolePatch.phone = cleanPhone;
    }
    updatePanelProfileDetails({
      fullName,
      phone: cleanPhone,
      email,
      role: activeRole,
      rolePatch,
    });
    setIsEditing(false);
    setSavedNotice(true);
  };

  return (
    <div className="flex min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom)-var(--grid-subbar))] flex-col divide-y divide-[var(--grid-line)] desktop:min-h-[calc(100dvh-var(--grid-header)-var(--grid-bottom))]">
      {/* Mobile Sticky Subbar & Desktop 84px Header */}
      <PanelTabHeader
        stickyId="panel-account-info"
        title={isEditing ? ai.editTitle : ai.title}
        action={
          !isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              className={PANEL_SECONDARY_BTN_CLASS}
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ai.editCta}</span>
            </button>
          ) : undefined
        }
        mobileAction={
          !isEditing ? (
            <button
              type="button"
              onClick={startEditing}
              aria-label={ai.editCta}
              className={PANEL_MOBILE_STICKY_ACTION_CLASS}
            >
              <PencilLine className="h-[17px] w-[17px]" aria-hidden="true" />
            </button>
          ) : undefined
        }
      />

      {/* Identity & Conditional Legal Entity Details */}
      <form
        onSubmit={handleSave}
        className="flex flex-1 flex-col justify-between divide-y divide-[var(--grid-line)]"
      >
        {/* Identity Section */}
        <section
          className={cn(
            'px-4 py-6 desktop:px-8 desktop:py-8',
            !hasLegalInfo && 'flex-1'
          )}
        >
          <div className={cn(isEditing && 'mx-auto w-full max-w-xl')}>
            {savedNotice ? (
              <div className="mb-6 flex items-center gap-2 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] px-4 py-3 text-start text-[13px] text-[var(--ink-primary)]">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{ai.savedToast}</span>
              </div>
            ) : null}

            <h2 className="mb-5 text-start text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
              {ai.identityHeading}
            </h2>

            {/* Unboxed Profile Avatar Row */}
            {!isEditing ? (
              <div className="mb-6 flex flex-col items-start justify-between gap-4 border-b border-[var(--grid-line)] pb-6 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[var(--grid-line)] bg-[var(--surface-hover)]">
                    {state.avatarUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={state.avatarUrl}
                        alt={state.fullName || ai.avatarHeading}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--ink-secondary)]">
                        <User className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 text-start">
                    <h3 className="text-[14px] font-medium text-[var(--ink-primary)]">
                      {ai.avatarHeading}
                    </h3>
                    <p className="text-[12px] text-[var(--ink-muted)]">
                      {ai.avatarHint}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarChange}
                    className="sr-only"
                  />
                  {!state.avatarUrl ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={PANEL_SECONDARY_BTN_CLASS}
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ai.addAvatarCta}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label={ai.changeAvatarCta}
                        title={ai.changeAvatarCta}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] bg-transparent text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                      >
                        <PencilLine className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updatePanelAvatar('');
                          setSavedNotice(true);
                        }}
                        aria-label={ai.removeAvatarCta}
                        title={ai.removeAvatarCta}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--grid-line)] bg-transparent text-[var(--ink-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : null}

            {isEditing ? (
              <div className="flex flex-col gap-6">
                <PanelField
                  id="acc-fullName"
                  label={f.fullName}
                  validationDict={dict.validation}
                >
                  <input
                    id="acc-fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={PANEL_INPUT_CLASS}
                  />
                </PanelField>

                <PanelField
                  id="acc-phone"
                  label={f.phone}
                  validationDict={dict.validation}
                >
                  <input
                    id="acc-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(normalizeDigits(e.target.value))}
                    className={cn(
                      PANEL_INPUT_CLASS,
                      'bidi-isolate text-start tabular-nums'
                    )}
                  />
                </PanelField>

                <PanelField
                  id="acc-email"
                  label={f.email}
                  optionalLabel={dict.common.optionalTag}
                  validationDict={dict.validation}
                >
                  <input
                    id="acc-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(PANEL_INPUT_CLASS, 'bidi-isolate text-start')}
                  />
                </PanelField>
              </div>
            ) : (
              <dl className="flex flex-col desktop:grid desktop:grid-cols-4">
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.fullName}
                  </dt>
                  <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                    {state.fullName || '—'}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {dict.workspace.activeRoleLabel}
                  </dt>
                  <dd className="mt-1.5 text-[14px] font-medium text-[var(--ink-primary)]">
                    {dict.roleSelect.roles[activeRole].title}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.phone}
                  </dt>
                  <dd
                    dir="ltr"
                    className="bidi-isolate mt-1.5 text-start text-[14px] font-medium tabular-nums text-[var(--ink-primary)]"
                  >
                    {state.phone || '—'}
                  </dd>
                </div>
                <div className="border-b border-[var(--grid-line)] py-4 text-start last:border-b-0 desktop:border-b-0 desktop:border-e desktop:border-[var(--grid-line)] desktop:px-5 desktop:py-1 desktop:first:ps-0 desktop:last:border-e-0 desktop:last:pe-0">
                  <dt className="text-[11px] text-[var(--ink-muted)]">
                    {f.email}
                  </dt>
                  <dd
                    dir="ltr"
                    className="bidi-isolate mt-1.5 truncate text-start text-[14px] font-medium text-[var(--ink-primary)]"
                  >
                    {state.email || '—'}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </section>

        {/* Conditional Legal Entity Info (Shown ONLY if entered) */}
        {hasLegalInfo ? (
          <section className="flex-1 px-4 py-6 desktop:px-8 desktop:py-8">
            <div className={cn(isEditing && 'mx-auto w-full max-w-xl')}>
              <h2 className="mb-4 text-start text-[clamp(0.9375rem,2.4vw,1rem)] font-medium text-[var(--ink-primary)]">
                {ai.legalInfoHeading}
              </h2>

              {isEditing ? (
                <div className="flex flex-col gap-6">
                  <PanelField
                    id="acc-legal-company"
                    label={f.companyName}
                    validationDict={dict.validation}
                  >
                    <input
                      id="acc-legal-company"
                      type="text"
                      value={asStr(legalDraft, 'companyName')}
                      onChange={(e) => setLegalField('companyName', e.target.value)}
                      className={PANEL_INPUT_CLASS}
                    />
                  </PanelField>

                  <PanelField
                    id="acc-legal-natid"
                    label={f.nationalId}
                    validationDict={dict.validation}
                  >
                    <input
                      id="acc-legal-natid"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={asStr(legalDraft, 'nationalId')}
                      onChange={(e) =>
                        setLegalField('nationalId', normalizeDigits(e.target.value))
                      }
                      className={cn(
                        PANEL_INPUT_CLASS,
                        'bidi-isolate text-start tabular-nums'
                      )}
                    />
                  </PanelField>

                  {activeRole === 'designer' ? (
                    <>
                      <PanelField
                        id="acc-legal-type"
                        label={f.legalEntityType}
                        validationDict={dict.validation}
                      >
                        <PanelSelect
                          id="acc-legal-type"
                          placeholder={dict.common.selectPlaceholder}
                          value={asStr(legalDraft, 'legalEntityType')}
                          onChange={(val) => setLegalField('legalEntityType', val)}
                          options={LEGAL_ENTITY_TYPE_IDS.map((id) => ({
                            value: id,
                            label: o.legalEntityTypes[id],
                          }))}
                        />
                      </PanelField>

                      <PanelField
                        id="acc-legal-domain"
                        label={f.activityDomain}
                        validationDict={dict.validation}
                      >
                        <input
                          id="acc-legal-domain"
                          type="text"
                          value={asStr(legalDraft, 'activityDomain')}
                          onChange={(e) =>
                            setLegalField('activityDomain', e.target.value)
                          }
                          className={PANEL_INPUT_CLASS}
                        />
                      </PanelField>
                    </>
                  ) : null}

                  <PanelField
                    id="acc-legal-rep"
                    label={f.representativeName}
                    validationDict={dict.validation}
                  >
                    <input
                      id="acc-legal-rep"
                      type="text"
                      value={asStr(legalDraft, 'representativeName')}
                      onChange={(e) =>
                        setLegalField('representativeName', e.target.value)
                      }
                      className={PANEL_INPUT_CLASS}
                    />
                  </PanelField>
                </div>
              ) : (
                <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  {legalRows.map((row, idx) => {
                    const isLastMobile = idx === legalRows.length - 1;
                    const smLastRowStart =
                      legalRows.length % 2 === 0
                        ? legalRows.length - 2
                        : legalRows.length - 1;
                    const isLastSmRow = idx >= smLastRowStart;
                    return (
                      <div
                        key={row.key}
                        className={cn(
                          'px-0 py-4 text-start',
                          isLastMobile
                            ? 'border-b-0'
                            : 'border-b border-[var(--grid-line)]',
                          isLastSmRow
                            ? 'sm:border-b-0'
                            : 'sm:border-b sm:border-[var(--grid-line)]'
                        )}
                      >
                        <dt className="text-[11px] text-[var(--ink-muted)]">
                          {row.label}
                        </dt>
                        <dd
                          dir={row.dirLtr ? 'ltr' : undefined}
                          className={cn(
                            'mt-1.5 text-[13px] font-medium leading-[1.6] text-[var(--ink-primary)]',
                            row.dirLtr && 'bidi-isolate text-start tabular-nums'
                          )}
                        >
                          {row.displayValue}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          </section>
        ) : null}

        {isEditing ? (
          <PanelStickySplitFooter
            startContent={
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex w-full cursor-pointer items-center justify-start gap-3 p-4 text-start transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
              >
                <X
                  className="h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
                  aria-hidden="true"
                />
                <span className="truncate text-[14px] font-medium text-[var(--ink-primary)]">
                  {dict.common.cancel}
                </span>
              </button>
            }
            endContent={
              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-end gap-3 p-4 text-end transition-colors duration-200 hover:bg-[var(--surface-hover)] desktop:px-8"
              >
                <Check
                  className="h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
                <span className="truncate text-[14px] font-semibold text-[var(--brand-primary)]">
                  {dict.common.saveChanges}
                </span>
              </button>
            }
          />
        ) : null}
      </form>
    </div>
  );
}
