'use client';

import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Info,
  RefreshCw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStickySubBar } from '@/components/frame/sticky-sub-bar-context';
import type { PanelDictionary } from '@/lib/panel/dictionaries/panel-dictionary';
import type { ValidationErrorKey } from '@/lib/panel/schemas/panel-schemas';
import { cn } from '@/lib/utils';

/* ============================================================================
   RASMAN ARCHITECTURAL FORM PRIMITIVES & 5 UI STATE BLOCKS
   Strictly aligned to Rasman CSS tokens, logical properties, and Apple hairlines
   ============================================================================ */

interface AccordionGroupContextValue {
  readonly openId: string | null;
  readonly toggleId: (id: string) => void;
}

const AccordionGroupContext = createContext<AccordionGroupContextValue | null>(
  null
);

export function PanelAccordionGroup({
  children,
  defaultOpenId = null,
}: {
  readonly children: ReactNode;
  readonly defaultOpenId?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  const toggleId = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <AccordionGroupContext.Provider value={{ openId, toggleId }}>
      {children}
    </AccordionGroupContext.Provider>
  );
}

type FloatingControlKind = 'input' | 'textarea' | 'select';

interface InspectedControl {
  readonly kind: FloatingControlKind | null;
  readonly element: ReactElement<Record<string, unknown>> | null;
  readonly hasValue: boolean;
  readonly hasSelectPlaceholder: boolean;
}

const NON_FLOATING_INPUT_TYPES = new Set([
  'range',
  'file',
  'checkbox',
  'radio',
  'hidden',
]);

function inspectPanelControl(children: ReactNode): InspectedControl {
  const items = Children.toArray(children);
  if (items.length !== 1 || !isValidElement(items[0])) {
    return {
      kind: null,
      element: null,
      hasValue: false,
      hasSelectPlaceholder: false,
    };
  }

  const el = items[0] as ReactElement<Record<string, unknown>>;
  const props = el.props;
  let kind: FloatingControlKind | null = null;

  if (el.type === 'input') {
    const inputType =
      typeof props.type === 'string' ? props.type.toLowerCase() : 'text';
    if (!NON_FLOATING_INPUT_TYPES.has(inputType)) {
      kind = 'input';
    }
  } else if (el.type === 'textarea') {
    kind = 'textarea';
  } else if (el.type === PanelSelect) {
    kind = 'select';
  }

  if (!kind) {
    return {
      kind: null,
      element: el,
      hasValue: false,
      hasSelectPlaceholder: false,
    };
  }

  const rawValue = props.value ?? props.defaultValue ?? '';
  const hasValue =
    typeof rawValue === 'string'
      ? rawValue.length > 0
      : typeof rawValue === 'number'
        ? !Number.isNaN(rawValue)
        : false;

  const hasSelectPlaceholder =
    kind === 'select' && Boolean(props.placeholder);

  return {
    kind,
    element: el,
    hasValue,
    hasSelectPlaceholder,
  };
}

export interface PanelFieldProps {
  readonly id?: string;
  readonly label: string;
  readonly required?: boolean;
  readonly optionalLabel?: string;
  readonly helperText?: string;
  readonly errorKey?: ValidationErrorKey;
  readonly validationDict: PanelDictionary['validation'];
  readonly badge?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

export function PanelField({
  id,
  label,
  required,
  optionalLabel,
  helperText,
  errorKey,
  validationDict,
  badge,
  children,
  className,
}: PanelFieldProps) {
  const fallbackId = useId();
  const [isFocused, setIsFocused] = useState(false);

  const { kind, element, hasValue, hasSelectPlaceholder } =
    inspectPanelControl(children);

  if (!kind || !element) {
    return (
      <div className={cn('flex flex-col gap-2 text-start', className)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="text-[13px] font-medium leading-[1.4] text-[var(--ink-primary)]"
          >
            {label}
            {required ? (
              <span className="ms-1 text-[var(--brand-primary)]" aria-hidden="true">
                *
              </span>
            ) : optionalLabel ? (
              <span className="ms-1.5 text-[11px] font-normal text-[var(--ink-muted)]">
                ({optionalLabel})
              </span>
            ) : null}
          </label>
          {badge ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brand-text-hover)]">
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{badge}</span>
            </span>
          ) : null}
        </div>

        {children}

        {helperText && !errorKey ? (
          <p className="text-[12px] leading-[1.6] text-[var(--ink-muted)]">
            {helperText}
          </p>
        ) : null}

        {errorKey ? (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-[12px] leading-[1.5] text-red-600 dark:text-red-400"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{validationDict[errorKey]}</span>
          </p>
        ) : null}
      </div>
    );
  }

  const resolvedId =
    id ??
    (typeof element.props.id === 'string' ? element.props.id : undefined) ??
    fallbackId;

  const isSelectWithoutPlaceholder =
    kind === 'select' && !hasSelectPlaceholder;
  const isFloating = isFocused || hasValue || isSelectWithoutPlaceholder;

  const clonedControl =
    kind === 'select'
      ? cloneElement(element, {
          id: resolvedId,
          hidePlaceholderText: !isFloating,
          hasError: Boolean(errorKey),
        })
      : cloneElement(element, {
          id: resolvedId,
          className: cn(
            typeof element.props.className === 'string'
              ? element.props.className
              : undefined,
            'placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-150 focus:placeholder:opacity-100',
            errorKey &&
              'border-b-red-600 focus:border-b-red-600 dark:border-b-red-400 dark:focus:border-b-red-400'
          ),
        });

  return (
    <div
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      className={cn('relative flex flex-col pt-4 text-start', className)}
    >
      <label
        htmlFor={resolvedId}
        className={cn(
          'pointer-events-none absolute start-0 max-w-full truncate leading-[1.4] transition-all duration-200 ease-out',
          isFloating
            ? 'top-0 text-[11px] font-medium'
            : kind === 'textarea'
              ? 'top-[26px] text-[14px] font-normal'
              : 'top-[27px] text-[14px] font-normal',
          kind === 'select' && !isFloating && 'pe-7',
          badge && isFloating && 'pe-16',
          errorKey
            ? 'text-red-600 dark:text-red-400'
            : isFocused
              ? 'text-[var(--ink-primary)]'
              : isFloating
                ? 'text-[var(--ink-secondary)]'
                : 'text-[var(--ink-muted)]'
        )}
      >
        {label}
        {required ? (
          <span className="ms-1 text-[var(--brand-primary)]" aria-hidden="true">
            *
          </span>
        ) : optionalLabel ? (
          <span
            className={cn(
              'ms-1.5 font-normal text-[var(--ink-muted)]',
              isFloating ? 'text-[10px]' : 'text-[12px]'
            )}
          >
            ({optionalLabel})
          </span>
        ) : null}
      </label>

      {badge ? (
        <span className="pointer-events-none absolute top-0 end-0 z-10 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brand-text-hover)]">
          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{badge}</span>
        </span>
      ) : null}

      {clonedControl}

      {helperText && !errorKey ? (
        <p className="mt-1.5 text-[12px] leading-[1.6] text-[var(--ink-muted)]">
          {helperText}
        </p>
      ) : null}

      {errorKey ? (
        <p
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-[1.5] text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{validationDict[errorKey]}</span>
        </p>
      ) : null}
    </div>
  );
}

export const PANEL_INPUT_CLASS = cn(
  'h-11 w-full rounded-none border-0 border-b border-[var(--grid-line)] bg-transparent px-0',
  'text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
  'transition-colors duration-200 focus:border-b-[var(--ink-primary)] focus:outline-none',
  'disabled:cursor-not-allowed disabled:opacity-60'
);

export const PANEL_TEXTAREA_CLASS = cn(
  'min-h-[96px] w-full rounded-none border-0 border-b border-[var(--grid-line)] bg-transparent px-0 py-2.5',
  'text-[14px] leading-[1.65] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]',
  'transition-colors duration-200 focus:border-b-[var(--ink-primary)] focus:outline-none'
);

export const PANEL_PRIMARY_BTN_CLASS = cn(
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-5',
  'bg-[var(--btn-start-bg)] text-[13px] font-medium leading-none whitespace-nowrap text-[var(--btn-start-ink)]',
  'transition-colors duration-200 hover:bg-[var(--btn-start-hover)] active:bg-[var(--btn-start-active)]',
  'disabled:cursor-not-allowed disabled:opacity-50'
);

export const PANEL_SECONDARY_BTN_CLASS = cn(
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--grid-line)] px-4',
  'bg-transparent text-[13px] font-medium leading-none whitespace-nowrap text-[var(--ink-primary)]',
  'transition-colors duration-200 hover:bg-[var(--surface-hover)]',
  'disabled:cursor-not-allowed disabled:opacity-50'
);

export const PANEL_CANCEL_BTN_CLASS = cn(
  'inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 px-3.5',
  'bg-red-500/12 text-[12px] font-medium leading-none whitespace-nowrap text-red-600',
  'transition-colors duration-200 hover:bg-red-500/20',
  'dark:bg-red-500/18 dark:text-red-400 dark:hover:bg-red-500/28',
  'disabled:cursor-not-allowed disabled:opacity-50'
);

export type PanelStatusTone =
  | 'pending'
  | 'approved'
  | 'in_progress'
  | 'cancelled'
  | 'neutral';

export function PanelStatusTag({
  tone,
  label,
  icon,
  className,
}: {
  readonly tone: PanelStatusTone;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly className?: string;
}) {
  const toneClass =
    tone === 'approved'
      ? 'bg-[color-mix(in_srgb,var(--brand-primary)_14%,transparent)] text-[var(--brand-primary)]'
      : tone === 'pending'
        ? 'bg-amber-500/14 text-amber-700 dark:bg-amber-400/16 dark:text-amber-300'
        : tone === 'in_progress'
          ? 'bg-sky-500/14 text-sky-700 dark:bg-sky-400/16 dark:text-sky-300'
          : tone === 'cancelled'
            ? 'bg-red-500/14 text-red-600 dark:bg-red-500/18 dark:text-red-400'
            : 'bg-[var(--surface-hover)] text-[var(--ink-secondary)]';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium leading-none whitespace-nowrap',
        toneClass,
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
}

export const PANEL_CARD_HOVER_CLASS =
  'transition-colors duration-200 hover:bg-[var(--surface-hover)]';

export const PANEL_MOBILE_STICKY_ACTION_CLASS = cn(
  'inline-flex h-[var(--grid-subbar)] w-[var(--grid-cell)] shrink-0 cursor-pointer items-center justify-center',
  'border-s border-[var(--grid-line)] text-[var(--ink-primary)] transition-colors duration-200',
  'hover:bg-[var(--surface-hover)]',
  'disabled:cursor-not-allowed disabled:opacity-50'
);

/* Single-choice architectural tile selector */
export interface ChoiceOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

/* Single-choice Apple-style underline dropdown select */
export function PanelSelect<T extends string>({
  id,
  options,
  value,
  onChange,
  placeholder,
  disabled,
  hidePlaceholderText,
  hasError,
  className,
}: {
  readonly id?: string;
  readonly options: readonly ChoiceOption<T>[];
  readonly value: string;
  readonly onChange: (next: T) => void;
  readonly placeholder?: string;
  readonly disabled?: boolean;
  readonly hidePlaceholderText?: boolean;
  readonly hasError?: boolean;
  readonly className?: string;
}) {
  return (
    <div className={cn('relative w-full', className)}>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(
          PANEL_INPUT_CLASS,
          'cursor-pointer appearance-none pe-7',
          !value &&
            (hidePlaceholderText
              ? 'text-transparent'
              : 'text-[var(--ink-muted)]'),
          hasError &&
            'border-b-red-600 focus:border-b-red-600 dark:border-b-red-400 dark:focus:border-b-red-400'
        )}
      >
        {placeholder ? (
          <option
            value=""
            disabled
            className="bg-[var(--bg-canvas)] text-[var(--ink-muted)]"
          >
            {placeholder}
          </option>
        ) : null}
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]"
      />
    </div>
  );
}

export function PanelRadioGroup<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
}: {
  readonly options: readonly ChoiceOption<T>[];
  readonly value: string;
  readonly onChange: (next: T) => void;
  readonly columns?: 2 | 3 | 4;
}) {
  const gridCols =
    columns === 4
      ? 'grid-cols-2 desktop:grid-cols-4'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div role="radiogroup" className={cn('grid gap-2', gridCols)}>
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex min-h-[42px] cursor-pointer items-center justify-between gap-2 rounded-[4px] border border-[var(--grid-line)] bg-transparent px-3.5 py-2.5 text-start text-[13px] leading-[1.4] transition-colors duration-200',
              selected
                ? 'font-medium text-[var(--ink-primary)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
            )}
          >
            <span className="min-w-0 flex-1">{opt.label}</span>
            <span
              aria-hidden="true"
              className={cn(
                'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
                selected
                  ? 'border-[var(--brand-primary)]'
                  : 'border-[var(--grid-line)]'
              )}
            >
              {selected ? (
                <span className="h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* Accordion Multi-Select Checkbox List (coordinated via PanelAccordionGroup; only checkbox activates on select) */
export function PanelMultiSelect<T extends string>({
  accordionId,
  title,
  required,
  optionalLabel,
  errorKey,
  validationDict,
  options,
  selectedValues,
  onChange,
  maxSelections,
  selectedCountLabel,
  maxLimitPrefix,
  extraContent,
}: {
  readonly accordionId?: string;
  readonly title?: string;
  readonly required?: boolean;
  readonly optionalLabel?: string;
  readonly errorKey?: ValidationErrorKey;
  readonly validationDict?: PanelDictionary['validation'];
  readonly options: readonly ChoiceOption<T>[];
  readonly selectedValues: readonly string[];
  readonly onChange: (next: T[]) => void;
  readonly maxSelections?: number;
  readonly selectedCountLabel?: string;
  readonly maxLimitPrefix?: string;
  readonly extraContent?: ReactNode;
}) {
  const generatedId = useId();
  const groupCtx = useContext(AccordionGroupContext);
  const [localOpen, setLocalOpen] = useState(false);

  const effectiveId = accordionId ?? generatedId;
  const isCollapsible = Boolean(title);
  const isOpen = isCollapsible
    ? groupCtx
      ? groupCtx.openId === effectiveId
      : localOpen
    : true;

  const handleToggleOpen = () => {
    if (!isCollapsible) return;
    if (groupCtx) {
      groupCtx.toggleId(effectiveId);
    } else {
      setLocalOpen((prev) => !prev);
    }
  };

  const isAtMax =
    typeof maxSelections === 'number' && selectedValues.length >= maxSelections;

  const toggleOption = (val: T) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((item) => item !== val) as T[]);
    } else if (!isAtMax) {
      onChange([...selectedValues, val] as T[]);
    }
  };

  const listMarkup = (
    <div className="flex flex-col">
      {typeof maxSelections === 'number' ? (
        <div className="flex items-center justify-between border-b border-[var(--grid-line)] py-2.5 text-[12px] text-[var(--ink-secondary)]">
          <span>
            {maxLimitPrefix ?? 'Max'} {maxSelections}
          </span>
          <span
            dir="ltr"
            className="bidi-isolate font-medium tabular-nums text-[var(--ink-primary)]"
          >
            {selectedValues.length} / {maxSelections}{' '}
            {selectedCountLabel ? `· ${selectedCountLabel}` : ''}
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        {options.map((opt) => {
          const isSelected = selectedValues.includes(opt.value);
          const isDisabled = !isSelected && isAtMax;

          return (
            <button
              key={opt.value}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              disabled={isDisabled}
              onClick={() => toggleOption(opt.value)}
              className={cn(
                'flex min-h-[44px] cursor-pointer items-center justify-between gap-3 border-b border-[var(--grid-line)] bg-transparent px-0 py-2.5 text-start text-[13px] leading-[1.45] transition-colors duration-150',
                isSelected
                  ? 'font-medium text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                isDisabled && 'cursor-not-allowed opacity-40'
              )}
            >
              <span className="min-w-0 flex-1">{opt.label}</span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150',
                  isSelected
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-ink-on-primary)]'
                    : 'border-[var(--grid-line)] bg-transparent'
                )}
              >
                {isSelected ? (
                  <Check className="h-3 w-3 stroke-[2.5]" />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {extraContent ? <div className="pt-3">{extraContent}</div> : null}
    </div>
  );

  if (!isCollapsible) {
    return listMarkup;
  }

  return (
    <div className="flex flex-col text-start">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={isOpen}
        className="flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--grid-line)] px-0 py-3 text-start transition-colors hover:text-[var(--ink-primary)]"
      >
        <span className="min-w-0 flex-1 text-[15px] font-medium leading-[1.45] text-[var(--ink-primary)]">
          {title}
          {required ? (
            <span className="ms-1 text-[var(--brand-primary)]" aria-hidden="true">
              *
            </span>
          ) : optionalLabel ? (
            <span className="ms-1.5 text-[11px] font-normal text-[var(--ink-muted)]">
              ({optionalLabel})
            </span>
          ) : null}
        </span>

        <span className="flex shrink-0 items-center gap-3">
          {selectedValues.length > 0 ? (
            <span
              dir="ltr"
              className="bidi-isolate text-[12px] font-medium tabular-nums text-[var(--brand-primary)]"
            >
              {selectedValues.length}
              {typeof maxSelections === 'number' ? ` / ${maxSelections}` : ''}
            </span>
          ) : null}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'h-4 w-4 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200',
              isOpen && 'rotate-180'
            )}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="pb-2 pt-1">{listMarkup}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {errorKey && validationDict ? (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1.5 text-[12px] leading-[1.5] text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{validationDict[errorKey]}</span>
        </p>
      ) : null}
    </div>
  );
}

/* Inline Per-Software Proficiency Selector (activates immediately per chosen software) */
export function PanelSoftwareProficiencyList<L extends string>({
  selectedSoftwares,
  softwareLabels,
  levels,
  levelLabels,
  values,
  onChange,
  errors,
  validationDict,
}: {
  readonly selectedSoftwares: readonly string[];
  readonly softwareLabels: Readonly<Record<string, string>>;
  readonly levels: readonly L[];
  readonly levelLabels: Readonly<Record<L, string>>;
  readonly values: Readonly<Record<string, string>>;
  readonly onChange: (softwareId: string, level: L) => void;
  readonly errors: Readonly<Record<string, ValidationErrorKey>>;
  readonly validationDict: PanelDictionary['validation'];
}) {
  if (selectedSoftwares.length === 0) {
    return null;
  }

  return (
    <div className="divide-y divide-[var(--grid-line)] border-b border-[var(--grid-line)]">
      {selectedSoftwares.map((sw) => {
        const currentLevel = values[sw] ?? '';
        const errKey = errors[`softwareProficiency.${sw}`];
        return (
          <div
            key={sw}
            className="flex flex-col gap-2.5 px-0 py-3.5 desktop:flex-row desktop:items-center desktop:justify-between"
          >
            <div className="flex flex-col gap-0.5 text-start">
              <span
                dir="ltr"
                className="bidi-isolate text-[13px] font-medium text-[var(--ink-primary)]"
              >
                {softwareLabels[sw] ?? sw}
              </span>
              {errKey ? (
                <span className="text-[11px] text-red-600 dark:text-red-400">
                  {validationDict[errKey]}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {levels.map((lvl) => {
                const active = currentLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange(sw, lvl)}
                    className={cn(
                      'h-8 cursor-pointer rounded-full border px-3.5 text-[12px] leading-none whitespace-nowrap transition-colors duration-150',
                      active
                        ? 'border-[var(--ink-primary)] bg-[var(--btn-start-bg)] font-medium text-[var(--btn-start-ink)]'
                        : 'border-[var(--grid-line)] bg-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    {levelLabels[lvl]}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* Architectural Guidance Callout (Hairline all-around border aligned to --grid-line) */
export function PanelGuidanceBox({
  message,
  className,
}: {
  readonly message: string;
  readonly className?: string;
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)] p-4 text-start',
        className
      )}
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-secondary)]"
        aria-hidden="true"
      />
      <p className="text-[13px] leading-[1.7] text-[var(--ink-secondary)]">
        {message}
      </p>
    </div>
  );
}

/* ============================================================================
   STANDARDIZED 5 UI STATE COMPONENTS (LOADING / EMPTY / ERROR / PARTIAL)
   ============================================================================ */

export function PanelSkeletonBlock({
  rows = 3,
}: {
  readonly rows?: number;
}) {
  return (
    <div className="flex flex-col gap-4 py-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-20 w-full animate-pulse rounded-[4px] border border-[var(--grid-line)] bg-[var(--surface-hover)]"
        />
      ))}
    </div>
  );
}

export function PanelEmptyBlock({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  readonly title: string;
  readonly subtitle: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-[4px] border border-dashed border-[var(--grid-line)] px-6 py-12 text-center">
      <div className="space-y-1.5">
        <h3 className="text-[15px] font-medium text-[var(--ink-primary)]">
          {title}
        </h3>
        <p className="max-w-md text-[13px] leading-[1.65] text-[var(--ink-muted)]">
          {subtitle}
        </p>
      </div>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className={PANEL_SECONDARY_BTN_CLASS}
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function PanelErrorBlock({
  title,
  subtitle,
  retryLabel,
  onRetry,
}: {
  readonly title: string;
  readonly subtitle: string;
  readonly retryLabel: string;
  readonly onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-[4px] border border-[var(--grid-line)] bg-red-500/5 p-5 text-start desktop:flex-row desktop:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h3 className="text-[14px] font-medium text-[var(--ink-primary)]">
            {title}
          </h3>
          <p className="text-[13px] text-[var(--ink-secondary)]">{subtitle}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className={PANEL_SECONDARY_BTN_CLASS}
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{retryLabel}</span>
      </button>
    </div>
  );
}

/**
 * Standardized Panel Tab Page Header:
 * - Mobile: Renders inside the glassmorphic sticky subbar (`mobileOnly: true`) with square flush action icon(s) matching landing pages.
 * - Desktop: Fixed 84px height in-flow header whose bottom hairline aligns pixel-for-pixel with the sidebar profile divider.
 */
export function PanelTabHeader({
  title,
  action,
  mobileAction,
  stickyId,
  className,
}: {
  readonly title: string;
  readonly action?: ReactNode;
  readonly mobileAction?: ReactNode;
  readonly stickyId?: string;
  readonly className?: string;
}) {
  useStickySubBar({
    id: stickyId ?? `panel-tab-${title}`,
    depth: 1,
    mobileOnly: true,
    ariaLabel: title,
    content: (
      <div className="flex h-[var(--grid-subbar)] w-full items-stretch justify-between">
        <h1 className="flex min-w-0 flex-1 items-center truncate px-4 text-start text-[clamp(0.9375rem,3.6vw,1.0625rem)] font-medium text-[var(--ink-primary)]">
          {title}
        </h1>
        {mobileAction ? (
          <div className="flex h-full shrink-0 items-stretch">{mobileAction}</div>
        ) : null}
      </div>
    ),
  });

  return (
    <header
      className={cn(
        'hidden desktop:flex h-[84px] items-center justify-between gap-3 border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] px-8',
        className
      )}
    >
      <h1 className="min-w-0 truncate text-start text-[clamp(1.125rem,1.6vw,1.25rem)] font-medium tracking-[-0.01em] text-[var(--ink-primary)]">
        {title}
      </h1>
      {action ? (
        <div className="flex shrink-0 items-center gap-2">{action}</div>
      ) : null}
    </header>
  );
}

/**
 * Sticky 50/50 Split Bottom Bar With '+' Crosshairs matching onboarding footer geometry.
 */
export function PanelStickySplitFooter({
  startContent,
  endContent,
  className,
}: {
  readonly startContent: ReactNode;
  readonly endContent: ReactNode;
  readonly className?: string;
}) {
  return (
    <div
      className={cn(
        'relative sticky bottom-[var(--grid-bottom)] z-20 grid grid-cols-2 border-t border-[var(--grid-line)]',
        'bg-[var(--bg-header-glass)] backdrop-blur-md backdrop-saturate-150 [transform:translateZ(0)]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[7px] -start-[7px] z-[35] block h-[13px] w-[13px]"
      >
        <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)]" />
        <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)]" />
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[7px] -end-[7px] z-[35] block h-[13px] w-[13px]"
      >
        <span className="absolute inset-y-0 start-[6px] block w-px bg-[var(--grid-crosshair)]" />
        <span className="absolute inset-x-0 top-[6px] block h-px bg-[var(--grid-crosshair)]" />
      </span>

      <div className="flex min-w-0 border-e border-[var(--grid-line)]">
        {startContent}
      </div>
      <div className="flex min-w-0">{endContent}</div>
    </div>
  );
}

