'use client';

import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { type ComponentProps, createContext, useContext } from 'react';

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

// Label and value cells restyle themselves per variant, so the root hands the variant down.
const DescriptionListContext = createContext<{ variant: Variant }>({ variant: 'default' });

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
      outline: 'asu:border-r asu:border-b asu:border-border asu:p-2',
    },
  },
  defaultVariants: { variant: 'default' },
});

export type DescriptionListProps = Omit<ComponentProps<'dl'>, 'className'> &
  VariantProps<typeof descriptionListVariants> & { className?: string };
export type DescriptionListItemProps = Omit<ComponentProps<'div'>, 'className'> & { className?: string };
export type DescriptionListLabelProps = Omit<ComponentProps<'dt'>, 'className'> & { className?: string };
export type DescriptionListValueProps = Omit<ComponentProps<'dd'>, 'className'> & { className?: string };

function DescriptionList({ className, variant, ...props }: DescriptionListProps) {
  const resolved: Variant = variant ?? 'default';
  return (
    <DescriptionListContext.Provider value={{ variant: resolved }}>
      <dl
        className={cn(descriptionListVariants({ variant: resolved }), className)}
        data-variant={resolved}
        {...props}
        data-slot="description-list"
      />
    </DescriptionListContext.Provider>
  );
}

// An item spans one label and value track pair of the root and lays its own label and value out
// on that pair through a subgrid, so every row lines up with the others.
function DescriptionListItem({ className, ...props }: DescriptionListItemProps) {
  return (
    <div
      className={cn('asu:col-span-2 asu:grid asu:grid-cols-subgrid', className)}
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
