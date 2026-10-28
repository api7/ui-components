'use client';

import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { type ComponentProps, type CSSProperties, createContext, useContext } from 'react';

// The root is a grid of label and value track pairs. The label track width comes from
// --asu-description-list-label-width, which defaults to the legacy console's 160px, so an
// application can override it with `style` or `className` on the root.
const descriptionListVariants = cva(
  'asu:grid asu:w-full asu:grid-cols-[repeat(var(--asu-description-list-columns,1),var(--asu-description-list-label-width,160px)_minmax(0,1fr))] asu:text-sm asu:leading-5',
  {
    variants: {
      variant: {
        default: '',
        // The outline variant reproduces the legacy console's bordered grid. The root draws the
        // top and left edges and every cell draws its bottom and right edge, so adjacent cells
        // share one line.
        outline: 'asu:border-t asu:border-l asu:border-border',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

type Variant = NonNullable<VariantProps<typeof descriptionListVariants>['variant']>;

// Label and value cells restyle themselves per variant, and an item clamps its span to the column
// count, so the root hands both down.
const DescriptionListContext = createContext<{ variant: Variant; columns: number }>({
  variant: 'default',
  columns: 1,
});

// A column count that is not a positive whole number falls back to the nearest valid one.
function normalizeColumns(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 1;
  return Math.max(1, Math.floor(value));
}

// A span is a whole number between 1 and the column count. Anything else counts as 1.
function clampColSpan(value: number | undefined, columns: number): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) return 1;
  return Math.min(columns, Math.floor(value));
}

const descriptionListLabelVariants = cva('asu:col-start-1 asu:min-w-0 asu:font-normal asu:text-muted-foreground', {
  variants: {
    variant: {
      default: 'asu:py-2 asu:pr-4',
      outline: 'asu:border-r asu:border-b asu:border-border asu:bg-table-header asu:px-4 asu:py-3',
    },
  },
  defaultVariants: { variant: 'default' },
});

const descriptionListValueVariants = cva('asu:col-[2/-1] asu:m-0 asu:min-w-0 asu:wrap-anywhere asu:text-foreground', {
  variants: {
    variant: {
      default: 'asu:py-2',
      // The legacy value cell had 8px of padding and was centered in its row. Cells here are
      // top aligned, so the vertical padding matches the label to keep one line values level.
      outline: 'asu:border-r asu:border-b asu:border-border asu:px-2 asu:py-3',
    },
  },
  defaultVariants: { variant: 'default' },
});

export type DescriptionListProps = Omit<ComponentProps<'dl'>, 'className'> &
  VariantProps<typeof descriptionListVariants> & { className?: string; columns?: number };
export type DescriptionListItemProps = Omit<ComponentProps<'div'>, 'className'> & {
  className?: string;
  colSpan?: number;
};
export type DescriptionListLabelProps = Omit<ComponentProps<'dt'>, 'className'> & { className?: string };
export type DescriptionListValueProps = Omit<ComponentProps<'dd'>, 'className'> & { className?: string };

function DescriptionList({ className, variant, columns, style, ...props }: DescriptionListProps) {
  const resolved: Variant = variant ?? 'default';
  const count = normalizeColumns(columns);
  return (
    <DescriptionListContext.Provider value={{ variant: resolved, columns: count }}>
      <dl
        className={cn(descriptionListVariants({ variant: resolved }), className)}
        data-variant={resolved}
        style={{ '--asu-description-list-columns': count, ...style } as CSSProperties}
        {...props}
        data-slot="description-list"
      />
    </DescriptionListContext.Provider>
  );
}

// An item spans `colSpan` label and value track pairs of the root and lays its own label and value
// out on those tracks through a subgrid, so every row lines up with the others.
function DescriptionListItem({ className, colSpan, style, ...props }: DescriptionListItemProps) {
  const { columns } = useContext(DescriptionListContext);
  return (
    <div
      className={cn('asu:grid asu:grid-cols-subgrid', className)}
      style={{ gridColumn: `span ${2 * clampColSpan(colSpan, columns)}`, ...style }}
      {...props}
      data-slot="description-list-item"
    />
  );
}

function DescriptionListLabel({ className, ...props }: DescriptionListLabelProps) {
  const { variant } = useContext(DescriptionListContext);
  return (
    <dt
      className={cn(descriptionListLabelVariants({ variant }), className)}
      {...props}
      data-slot="description-list-label"
    />
  );
}

function DescriptionListValue({ className, ...props }: DescriptionListValueProps) {
  const { variant } = useContext(DescriptionListContext);
  return (
    <dd
      className={cn(descriptionListValueVariants({ variant }), className)}
      {...props}
      data-slot="description-list-value"
    />
  );
}

export { DescriptionList, DescriptionListItem, DescriptionListLabel, DescriptionListValue, descriptionListVariants };
