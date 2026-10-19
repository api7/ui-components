import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export type TableProps = Omit<ComponentProps<'table'>, 'className'> & {
  className?: string;
  containerClassName?: string;
};

function Table({ className, containerClassName, ...props }: TableProps) {
  return (
    <div data-slot="table-container" className={cn('asu:relative asu:w-full asu:overflow-x-auto', containerClassName)}>
      <table
        className={cn('asu:w-full asu:caption-bottom asu:border-collapse asu:text-sm', className)}
        {...props}
        data-slot="table"
      />
    </div>
  );
}

export type TableHeaderProps = Omit<ComponentProps<'thead'>, 'className'> & { className?: string };

function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead className={cn(className)} {...props} data-slot="table-header" />;
}

export type TableBodyProps = Omit<ComponentProps<'tbody'>, 'className'> & { className?: string };

function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody className={cn('asu:[&_tr:hover]:bg-muted/50', className)} {...props} data-slot="table-body" />;
}

export type TableRowProps = Omit<ComponentProps<'tr'>, 'className'> & { className?: string };

function TableRow({ className, ...props }: TableRowProps) {
  return (
    <tr className={cn('asu:group/row asu:border-b asu:border-border', className)} {...props} data-slot="table-row" />
  );
}

export type TableHeadProps = Omit<ComponentProps<'th'>, 'className'> & { className?: string };

function TableHead({ className, ...props }: TableHeadProps) {
  return (
    <th
      className={cn(
        'asu:h-10 asu:px-4 asu:py-2 asu:text-left asu:align-middle asu:text-xs asu:font-medium asu:text-muted-foreground asu:bg-table-header',
        className
      )}
      scope="col"
      {...props}
      data-slot="table-head"
    />
  );
}

export type TableCellProps = Omit<ComponentProps<'td'>, 'className'> & { className?: string };

function TableCell({ className, ...props }: TableCellProps) {
  return (
    <td
      className={cn('asu:p-4 asu:align-middle asu:text-sm asu:leading-[1.75] asu:text-foreground', className)}
      {...props}
      data-slot="table-cell"
    />
  );
}

export type TableCaptionProps = Omit<ComponentProps<'caption'>, 'className'> & { className?: string };

function TableCaption({ className, ...props }: TableCaptionProps) {
  return (
    <caption
      className={cn('asu:mt-4 asu:text-sm asu:text-muted-foreground', className)}
      {...props}
      data-slot="table-caption"
    />
  );
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption };
