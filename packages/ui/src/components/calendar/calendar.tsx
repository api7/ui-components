'use client';

import { buttonVariants } from '@/components/button/button';
import { useLocale } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, type ComponentProps, type Ref } from 'react';
import {
  DayPicker,
  getDefaultClassNames,
  labelDayButton as defaultLabelDayButton,
  type ChevronProps,
  type DayButtonProps,
  type DayProps,
  type Labels,
  type RootProps,
} from 'react-day-picker';
import { enUS, zhCN } from 'react-day-picker/locale';

export type CalendarProps = ComponentProps<typeof DayPicker>;

type CalendarClassNames = NonNullable<CalendarProps['classNames']>;

type LabelDayButton = Labels['labelDayButton'];

/**
 * Wraps a day button label so the day number reads as a word of its own. The default full date
 * format spells the day as an ordinal ("September 1st, 2026"), so the visible text "1" is not part
 * of the accessible name, which WCAG 2.5.3 (Label in Name) and axe's label-content-name-mismatch
 * require. The locale still supplies the weekday, month and the today and selected wording.
 */
function withPlainDayNumber(
  labelDayButton: LabelDayButton,
  locale: NonNullable<CalendarProps['locale']>
): LabelDayButton {
  const pattern = locale.formatLong?.date({ width: 'full' }).replace(/\bdo\b/g, 'd');
  return (date, modifiers, options, dateLib) => {
    if (!pattern || !dateLib) return labelDayButton(date, modifiers, options, dateLib);
    const plain = Object.create(dateLib) as typeof dateLib;
    plain.format = (value, formatStr, formatOptions) =>
      dateLib.format(value, formatStr === 'PPPP' ? pattern : formatStr, formatOptions);
    return labelDayButton(date, modifiers, options, plain);
  };
}

/** Merges a consumer's `classNames` prop with ours key by key. Consumer classes are appended to the
 * key's own classes (the cell's fixed size, range-band fillers and state looks), which they cannot
 * replace: only `` utilities take part in `cn`'s conflict resolution. */
function mergeClassNames(base: CalendarClassNames, overrides: CalendarClassNames = {}): CalendarClassNames {
  const merged: CalendarClassNames = { ...base };
  for (const key of Object.keys(overrides) as (keyof CalendarClassNames)[]) {
    merged[key] = cn(base[key], overrides[key]);
  }
  return merged;
}

/** Resolved layout values that CalendarDay needs but react-day-picker does not expose on its own
 * context: the effective weekStartsOn (ISOWeek/prop/locale, resolved once in Calendar) and
 * showOutsideDays, for computing each day's week-row column and neighbour visibility. */
const CalendarDayContext = createContext<{ weekStartsOn: number; showOutsideDays: boolean }>({
  weekStartsOn: 0,
  showOutsideDays: false,
});

/** Module-scope so its identity is stable across renders; an inline component recreated on every
 * render would remount and lose focus. */
function CalendarRoot({ className: rootClassName, rootRef, ...rootProps }: RootProps) {
  return <div ref={rootRef} className={cn(rootClassName)} {...rootProps} data-slot="calendar" />;
}

/** Module-scope for stable identity (see CalendarRoot). */
function CalendarChevron({ className: chevronClassName, orientation, ...chevronProps }: ChevronProps) {
  if (orientation === 'left') return <ChevronLeft className={cn('size-4', chevronClassName)} {...chevronProps} />;
  if (orientation === 'right') return <ChevronRight className={cn('size-4', chevronClassName)} {...chevronProps} />;
  return <ChevronDown className={cn('size-4', chevronClassName)} {...chevronProps} />;
}

/** Module-scope for stable identity (see CalendarRoot). Reads the resolved weekStartsOn and
 * showOutsideDays from CalendarDayContext since Calendar computes them from locale/ISOWeek. */
function CalendarDay({ day, modifiers, ...dayProps }: DayProps) {
  const { weekStartsOn, showOutsideDays } = useContext(CalendarDayContext);
  // A range start or end is joined to the band only toward a neighbour that is in the same week
  // row and visible; one-day ranges, row edges and hidden outside days get no filler.
  const column = (day.date.getDay() - weekStartsOn + 7) % 7;
  const isVisible = (date: Date) => showOutsideDays || date.getMonth() === day.displayMonth.getMonth();
  const shift = (offset: number) => new Date(day.date.getFullYear(), day.date.getMonth(), day.date.getDate() + offset);
  const joinNext = modifiers.range_start && !modifiers.range_end && column < 6 && isVisible(shift(1));
  const joinPrev = modifiers.range_end && !modifiers.range_start && column > 0 && isVisible(shift(-1));
  return (
    <td
      {...dayProps}
      // Tailwind turns `_` in arbitrary variants into spaces, so selectors key on this attribute
      // rather than react-day-picker's rdp-range_middle class.
      data-range-middle={modifiers.range_middle || undefined}
      data-row-start={column === 0 || undefined}
      data-row-end={column === 6 || undefined}
      data-join-next={joinNext || undefined}
      data-join-prev={joinPrev || undefined}
    />
  );
}

/**
 * Wraps react-day-picker's DayPicker with this library's visual conventions. Locale falls back to
 * ConfigProvider's locale (en-US -> enUS, zh-CN -> zhCN) when the `locale` prop is not given. The
 * previous/next buttons flank each month's caption (`navLayout="around"`) so they land on the
 * caption row instead of react-day-picker's default single nav placed above every month.
 *
 * `classNames` is merged per key with this component's classes. Use it to style states that have no
 * look of their own, such as `today`, with the app's own class; the library's state looks (for
 * example `selected`) cannot be replaced. Today is not highlighted unless `classNames.today` is set,
 * for example `classNames={{ today: 'my-today' }}` with `.my-today > button { border: 1px solid
 * var(--color-primary); }` in the app's CSS.
 */
function Calendar({ className, classNames, locale, navLayout, components, ...props }: CalendarProps) {
  const configLocale = useLocale();
  const resolvedLocale = locale ?? (configLocale === 'zh-CN' ? zhCN : enUS);
  const defaultClassNames = getDefaultClassNames();
  // An application that sets its own labelDayButton keeps it untouched.
  const localeLabel = resolvedLocale.labels?.labelDayButton;
  const labels: CalendarProps['labels'] = props.labels?.labelDayButton
    ? props.labels
    : {
        ...props.labels,
        labelDayButton: withPlainDayNumber(
          typeof localeLabel === 'function' ? localeLabel : defaultLabelDayButton,
          resolvedLocale
        ),
      };
  const resolvedWeekStartsOn = props.ISOWeek ? 1 : (props.weekStartsOn ?? resolvedLocale.options?.weekStartsOn ?? 0);

  const dayContextValue = useMemo(
    () => ({ weekStartsOn: resolvedWeekStartsOn, showOutsideDays: props.showOutsideDays ?? false }),
    [resolvedWeekStartsOn, props.showOutsideDays]
  );

  const mergedComponents = useMemo(
    () => ({
      Root: CalendarRoot,
      Chevron: CalendarChevron,
      DayButton: CalendarDayButton,
      Day: CalendarDay,
      ...components,
    }),
    [components]
  );

  const ownClassNames: CalendarClassNames = {
    root: cn(defaultClassNames.root),
    months: cn('flex flex-col gap-4 sm:flex-row', defaultClassNames.months),
    month: cn('relative flex w-full flex-col gap-3', defaultClassNames.month),
    button_previous: cn(
      buttonVariants({ variant: 'ghost' }),
      'absolute top-0 left-0 size-7 rounded-sm p-0 hover:bg-accent-hover',
      defaultClassNames.button_previous
    ),
    button_next: cn(
      buttonVariants({ variant: 'ghost' }),
      'absolute top-0 right-0 size-7 rounded-sm p-0 hover:bg-accent-hover',
      defaultClassNames.button_next
    ),
    month_caption: cn('flex h-7 items-center justify-center', defaultClassNames.month_caption),
    // With dropdowns the label also carries the chevron, so it must lay out inline.
    caption_label: cn(
      'text-sm font-medium select-none',
      props.captionLayout?.startsWith('dropdown') &&
        'flex items-center gap-1 rounded-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground',
      defaultClassNames.caption_label
    ),
    dropdowns: cn('flex items-center justify-center gap-1.5 text-sm font-medium', defaultClassNames.dropdowns),
    dropdown_root: cn(
      'relative rounded-sm has-focus-visible:ring-2 has-focus-visible:ring-ring/40',
      defaultClassNames.dropdown_root
    ),
    dropdown: cn('absolute inset-0 opacity-0', defaultClassNames.dropdown),
    month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
    weekdays: cn('flex', defaultClassNames.weekdays),
    weekday: cn(
      'flex size-8 items-center justify-center text-xs font-normal text-muted-foreground',
      defaultClassNames.weekday
    ),
    week: cn('mt-1 flex', defaultClassNames.week),
    week_number_header: cn('size-8', defaultClassNames.week_number_header),
    week_number: cn(
      'flex size-8 items-center justify-center text-xs text-muted-foreground',
      defaultClassNames.week_number
    ),
    day: cn(
      'relative size-8 p-0 text-center align-middle',
      // Fillers joining a range start or end button to the band beside it (see CalendarDay).
      'data-join-next:after:absolute data-join-next:after:top-1/2 data-join-next:after:right-0 data-join-next:after:h-6 data-join-next:after:w-1 data-join-next:after:-translate-y-1/2 data-join-next:after:bg-info-subtle',
      'data-join-prev:after:absolute data-join-prev:after:top-1/2 data-join-prev:after:left-0 data-join-prev:after:h-6 data-join-prev:after:w-1 data-join-prev:after:-translate-y-1/2 data-join-prev:after:bg-info-subtle',
      defaultClassNames.day
    ),
    range_start: cn(defaultClassNames.range_start),
    range_middle: cn(
      'relative before:absolute before:inset-x-0 before:inset-y-1 before:bg-info-subtle',
      // At a week row edge the band stops at the day button's edge so it lines up with the
      // buttons in that column instead of running to the outer edge of the cell. Logical
      // properties (start/end) keep this correct under RTL.
      'data-row-start:before:start-1 data-row-end:before:end-1',
      defaultClassNames.range_middle
    ),
    range_end: cn(defaultClassNames.range_end),
    hidden: cn('invisible', defaultClassNames.hidden),
    // Day states live on the standard react-day-picker classNames keys (applied to the cell) and
    // style the cell's day button. Today has no look by default; an app opts in with its own
    // class through classNames.today.
    today: cn(defaultClassNames.today),
    selected: cn(
      '[&:not([data-range-middle])>button]:bg-primary [&:not([data-range-middle])>button]:text-primary-foreground [&:not([data-range-middle])>button]:hover:bg-primary',
      defaultClassNames.selected
    ),
    disabled: cn(
      '[&>button]:pointer-events-none [&>button]:text-muted-foreground [&>button]:opacity-50',
      defaultClassNames.disabled
    ),
    outside: cn('[&>button]:text-muted-foreground [&>button]:opacity-50', defaultClassNames.outside),
  };

  return (
    <CalendarDayContext.Provider value={dayContextValue}>
      <DayPicker
        locale={resolvedLocale}
        navLayout={navLayout ?? 'around'}
        className={cn('w-fit select-none', className)}
        classNames={mergeClassNames(ownClassNames, classNames)}
        components={mergedComponents}
        // In range mode a click after a complete range starts a new one (legacy antd behavior)
        // instead of stretching the old range; pass resetOnSelect={false} to keep stretching.
        {...(props.mode === 'range' ? { resetOnSelect: true } : {})}
        {...props}
        labels={labels}
      />
    </CalendarDayContext.Provider>
  );
}

/**
 * A fixed 24px button centered in the 32px `day` cell (the legacy antd sizing). It only owns its
 * size, hover and focus ring; today, selected, disabled and outside looks come from the matching
 * classNames keys on the cell, so they can be overridden like any react-day-picker class.
 */
// `modifiers` is taken out so it is not forwarded to the DOM button.
function CalendarDayButton({
  className,
  day,
  modifiers,
  ref: forwardedRef,
  ...props
}: DayButtonProps & { ref?: Ref<HTMLButtonElement> }) {
  const ref = useRef<HTMLButtonElement>(null);
  // react-day-picker moves keyboard focus by marking the next day as `focused`; without this the
  // DOM focus never follows, so ArrowRight/PageDown etc. change the model but not what the user
  // sees or types into next.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  const { date } = day;
  const isoDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return (
    <button
      type="button"
      data-day={isoDate}
      {...props}
      ref={(node: HTMLButtonElement | null) => {
        ref.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      }}
      data-slot="calendar-day"
      className={cn(
        'absolute inset-0 m-auto flex size-6 items-center justify-center rounded-sm text-sm outline-none hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-ring/40',
        className
      )}
    />
  );
}

export { Calendar };
