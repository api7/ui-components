'use client';

import { buttonVariants } from '@/components/button/button';
import { useLocale } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, type ComponentProps, type Ref } from 'react';
import {
  DayPicker,
  getDefaultClassNames,
  type ChevronProps,
  type DayButtonProps,
  type DayProps,
  type RootProps,
} from 'react-day-picker';
import { enUS, zhCN } from 'react-day-picker/locale';

export type CalendarProps = ComponentProps<typeof DayPicker>;

type CalendarClassNames = NonNullable<CalendarProps['classNames']>;

/** Merges a consumer's `classNames` prop with ours key by key. Consumer classes are appended to the
 * key's own classes (the cell's fixed size, range-band fillers and state looks), which they cannot
 * replace: only `asu:` utilities take part in `cn`'s conflict resolution. */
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
  if (orientation === 'left') return <ChevronLeft className={cn('asu:size-4', chevronClassName)} {...chevronProps} />;
  if (orientation === 'right') return <ChevronRight className={cn('asu:size-4', chevronClassName)} {...chevronProps} />;
  return <ChevronDown className={cn('asu:size-4', chevronClassName)} {...chevronProps} />;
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
 * var(--asu-primary); }` in the app's CSS.
 */
function Calendar({ className, classNames, locale, navLayout, components, ...props }: CalendarProps) {
  const configLocale = useLocale();
  const resolvedLocale = locale ?? (configLocale === 'zh-CN' ? zhCN : enUS);
  const defaultClassNames = getDefaultClassNames();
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
    months: cn('asu:flex asu:flex-col asu:gap-4 asu:sm:flex-row', defaultClassNames.months),
    month: cn('asu:relative asu:flex asu:w-full asu:flex-col asu:gap-3', defaultClassNames.month),
    button_previous: cn(
      buttonVariants({ variant: 'ghost' }),
      'asu:absolute asu:top-0 asu:left-0 asu:size-7 asu:rounded-sm asu:p-0 asu:hover:bg-accent-hover',
      defaultClassNames.button_previous
    ),
    button_next: cn(
      buttonVariants({ variant: 'ghost' }),
      'asu:absolute asu:top-0 asu:right-0 asu:size-7 asu:rounded-sm asu:p-0 asu:hover:bg-accent-hover',
      defaultClassNames.button_next
    ),
    month_caption: cn('asu:flex asu:h-7 asu:items-center asu:justify-center', defaultClassNames.month_caption),
    // With dropdowns the label also carries the chevron, so it must lay out inline.
    caption_label: cn(
      'asu:text-sm asu:font-medium asu:select-none',
      props.captionLayout?.startsWith('dropdown') &&
        'asu:flex asu:items-center asu:gap-1 asu:rounded-sm asu:[&>svg]:size-3.5 asu:[&>svg]:text-muted-foreground',
      defaultClassNames.caption_label
    ),
    dropdowns: cn(
      'asu:flex asu:items-center asu:justify-center asu:gap-1.5 asu:text-sm asu:font-medium',
      defaultClassNames.dropdowns
    ),
    dropdown_root: cn(
      'asu:relative asu:rounded-sm asu:has-focus-visible:ring-2 asu:has-focus-visible:ring-ring/40',
      defaultClassNames.dropdown_root
    ),
    dropdown: cn('asu:absolute asu:inset-0 asu:opacity-0', defaultClassNames.dropdown),
    month_grid: cn('asu:w-full asu:border-collapse', defaultClassNames.month_grid),
    weekdays: cn('asu:flex', defaultClassNames.weekdays),
    weekday: cn(
      'asu:flex asu:size-8 asu:items-center asu:justify-center asu:text-xs asu:font-normal asu:text-muted-foreground',
      defaultClassNames.weekday
    ),
    week: cn('asu:mt-1 asu:flex', defaultClassNames.week),
    week_number_header: cn('asu:size-8', defaultClassNames.week_number_header),
    week_number: cn(
      'asu:flex asu:size-8 asu:items-center asu:justify-center asu:text-xs asu:text-muted-foreground',
      defaultClassNames.week_number
    ),
    day: cn(
      'asu:relative asu:size-8 asu:p-0 asu:text-center asu:align-middle',
      // Fillers joining a range start or end button to the band beside it (see CalendarDay).
      'asu:data-join-next:after:absolute asu:data-join-next:after:top-1/2 asu:data-join-next:after:right-0 asu:data-join-next:after:h-6 asu:data-join-next:after:w-1 asu:data-join-next:after:-translate-y-1/2 asu:data-join-next:after:bg-info-subtle',
      'asu:data-join-prev:after:absolute asu:data-join-prev:after:top-1/2 asu:data-join-prev:after:left-0 asu:data-join-prev:after:h-6 asu:data-join-prev:after:w-1 asu:data-join-prev:after:-translate-y-1/2 asu:data-join-prev:after:bg-info-subtle',
      defaultClassNames.day
    ),
    range_start: cn(defaultClassNames.range_start),
    range_middle: cn(
      'asu:relative asu:before:absolute asu:before:inset-x-0 asu:before:inset-y-1 asu:before:bg-info-subtle',
      // At a week row edge the band stops at the day button's edge so it lines up with the
      // buttons in that column instead of running to the outer edge of the cell. Logical
      // properties (start/end) keep this correct under RTL.
      'asu:data-row-start:before:start-1 asu:data-row-end:before:end-1',
      defaultClassNames.range_middle
    ),
    range_end: cn(defaultClassNames.range_end),
    hidden: cn('asu:invisible', defaultClassNames.hidden),
    // Day states live on the standard react-day-picker classNames keys (applied to the cell) and
    // style the cell's day button. Today has no look by default; an app opts in with its own
    // class through classNames.today.
    today: cn(defaultClassNames.today),
    selected: cn(
      'asu:[&:not([data-range-middle])>button]:bg-primary asu:[&:not([data-range-middle])>button]:text-primary-foreground asu:[&:not([data-range-middle])>button]:hover:bg-primary',
      defaultClassNames.selected
    ),
    disabled: cn(
      'asu:[&>button]:pointer-events-none asu:[&>button]:text-muted-foreground asu:[&>button]:opacity-50',
      defaultClassNames.disabled
    ),
    outside: cn('asu:[&>button]:text-muted-foreground asu:[&>button]:opacity-50', defaultClassNames.outside),
  };

  return (
    <CalendarDayContext.Provider value={dayContextValue}>
      <DayPicker
        locale={resolvedLocale}
        navLayout={navLayout ?? 'around'}
        className={cn('asu:w-fit asu:select-none', className)}
        classNames={mergeClassNames(ownClassNames, classNames)}
        components={mergedComponents}
        // In range mode a click after a complete range starts a new one (legacy antd behavior)
        // instead of stretching the old range; pass resetOnSelect={false} to keep stretching.
        {...(props.mode === 'range' ? { resetOnSelect: true } : {})}
        {...props}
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
        'asu:absolute asu:inset-0 asu:m-auto asu:flex asu:size-6 asu:items-center asu:justify-center asu:rounded-sm asu:text-sm asu:outline-none asu:hover:bg-accent-hover asu:focus-visible:ring-2 asu:focus-visible:ring-ring/40',
        className
      )}
    />
  );
}

export { Calendar };
