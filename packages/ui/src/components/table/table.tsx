import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

export type TableProps = Omit<ComponentProps<'table'>, 'className'> & {
  className?: string;
  containerClassName?: string;
  containerRef?: ComponentProps<'div'>['ref'];
};

function Table({ className, containerClassName, containerRef, ...props }: TableProps) {
  return (
    <div
      ref={containerRef}
      data-slot="table-container"
      className={cn('relative w-full overflow-x-auto', containerClassName)}
    >
      <table className={cn('w-full caption-bottom border-collapse text-sm', className)} {...props} data-slot="table" />
    </div>
  );
}

export type TableHeaderProps = Omit<ComponentProps<'thead'>, 'className'> & { className?: string };

function TableHeader({ className, ...props }: TableHeaderProps) {
  return <thead className={cn(className)} {...props} data-slot="table-header" />;
}

export type TableBodyProps = Omit<ComponentProps<'tbody'>, 'className'> & { className?: string };

function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody className={cn('[&_tr:hover]:bg-muted/50', className)} {...props} data-slot="table-body" />;
}

export type TableRowProps = Omit<ComponentProps<'tr'>, 'className'> & { className?: string };

function TableRow({ className, ...props }: TableRowProps) {
  return <tr className={cn('group/row border-b border-border', className)} {...props} data-slot="table-row" />;
}

export type TableHeadProps = Omit<ComponentProps<'th'>, 'className'> & { className?: string };

function TableHead({ className, ...props }: TableHeadProps) {
  return (
    <th
      className={cn(
        'h-10 px-4 py-2 text-left align-middle text-xs font-medium text-muted-foreground bg-table-header',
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
      className={cn('p-4 align-middle text-sm leading-[1.75] text-foreground', className)}
      {...props}
      data-slot="table-cell"
    />
  );
}

export type TableCaptionProps = Omit<ComponentProps<'caption'>, 'className'> & { className?: string };

function TableCaption({ className, ...props }: TableCaptionProps) {
  return (
    <caption className={cn('mt-4 text-sm text-muted-foreground', className)} {...props} data-slot="table-caption" />
  );
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption };
