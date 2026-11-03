'use client';

import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import { useRender } from '@base-ui/react/use-render';
import { ChevronRight } from 'lucide-react';
import type { ComponentProps } from 'react';

export type BreadcrumbProps = ComponentProps<'nav'>;

function Breadcrumb({ className, ...props }: BreadcrumbProps) {
  const messages = useMessages();
  return (
    <nav
      aria-label={messages.breadcrumb.label}
      className={cn('text-sm', className)}
      {...props}
      data-slot="breadcrumb"
    />
  );
}

export type BreadcrumbListProps = ComponentProps<'ol'>;

function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return (
    <ol
      className={cn('flex flex-wrap items-center gap-2 text-muted-foreground', className)}
      {...props}
      data-slot="breadcrumb-list"
    />
  );
}

export type BreadcrumbItemProps = ComponentProps<'li'>;

function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return (
    <li
      className={cn('inline-flex min-w-0 max-w-full items-center gap-2', className)}
      {...props}
      data-slot="breadcrumb-item"
    />
  );
}

export type BreadcrumbLinkProps = useRender.ComponentProps<'a'>;

function BreadcrumbLink({ render, className, ...props }: BreadcrumbLinkProps) {
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      ...props,
      className: cn(
        'min-w-0 rounded-sm wrap-anywhere outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/40',
        className
      ),
      'data-slot': 'breadcrumb-link',
    },
  });
}

export type BreadcrumbPageProps = ComponentProps<'span'>;

function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return (
    <span
      aria-current="page"
      className={cn('min-w-0 text-foreground wrap-anywhere', className)}
      {...props}
      data-slot="breadcrumb-page"
    />
  );
}

export type BreadcrumbSeparatorProps = ComponentProps<'li'>;

function BreadcrumbSeparator({ className, children, ...props }: BreadcrumbSeparatorProps) {
  return (
    <li
      className={cn('inline-flex shrink-0 items-center [&>svg]:size-4', className)}
      {...props}
      role="presentation"
      aria-hidden="true"
      data-slot="breadcrumb-separator"
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator };
