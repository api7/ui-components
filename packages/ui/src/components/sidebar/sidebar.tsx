'use client';

import { Separator } from '@/components/separator/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip/tooltip';
import { cn } from '@/lib/cn';
import { cloneElement, useId } from 'react';
import type { ComponentProps, MouseEvent, ReactElement, ReactNode } from 'react';

export type SidebarProps = ComponentProps<'nav'>;

function Sidebar({ className, ...props }: SidebarProps) {
  return (
    <nav className={cn('asu:w-[226px] asu:bg-background asu:p-2 asu:pt-5', className)} {...props} data-slot="sidebar" />
  );
}

export type SidebarGroupProps = ComponentProps<'div'> & {
  label?: ReactNode;
  separator?: boolean;
};

function SidebarGroup({ label, separator = false, className, children, ...props }: SidebarGroupProps) {
  return (
    <>
      {separator && (
        <div data-slot="sidebar-group-separator">
          <Separator className="asu:my-2" />
        </div>
      )}
      <div className={cn('asu:mb-2', className)} {...props} data-slot="sidebar-group">
        {label && (
          <div
            className="asu:px-2 asu:py-2 asu:pl-4 asu:text-xs asu:text-muted-foreground"
            data-slot="sidebar-group-label"
          >
            {label}
          </div>
        )}
        {children}
      </div>
    </>
  );
}

export type SidebarItemProps = Omit<ComponentProps<'a'>, 'className' | 'children' | 'render'> & {
  render?: ReactElement<Record<string, unknown>>;
  className?: string;
  active?: boolean;
  disabled?: boolean;
  disabledReason?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
};

function SidebarItem({
  render,
  className,
  active = false,
  disabled = false,
  disabledReason,
  icon,
  children,
  onClick,
  href,
  tabIndex,
  ...props
}: SidebarItemProps) {
  const reasonId = useId();
  const content = (
    <>
      {icon && (
        <span aria-hidden="true" className="asu:size-5 asu:shrink-0 asu:[&>svg]:size-5" data-slot="sidebar-item-icon">
          {icon}
        </span>
      )}
      <span className="asu:truncate">{children}</span>
      {active && (
        <span
          aria-hidden="true"
          className="asu:absolute asu:inset-y-0 asu:left-0 asu:w-1 asu:bg-sidebar-indicator"
          data-slot="sidebar-item-indicator"
        />
      )}
    </>
  );

  const base = render ?? <a href={href}>{content}</a>;
  // A consumer link passed through `render` keeps its own className and onClick; ours are merged in.
  const baseProps = base.props as {
    className?: string;
    href?: string;
    'aria-describedby'?: string;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  };
  const showReason = disabled && disabledReason != null;
  const element = cloneElement(
    base,
    {
      ...props,
      // A consumer link passed through `render` may carry its own destination.
      href: disabled ? undefined : (href ?? baseProps.href),
      // Base UI tooltips are not announced, so the reason is also exposed as a description.
      'aria-describedby': showReason
        ? [props['aria-describedby'] ?? baseProps['aria-describedby'], reasonId].filter(Boolean).join(' ')
        : props['aria-describedby'],
      // Removing `href` drops the anchor's implicit link role, so a disabled item restates it
      // explicitly to stay reachable by role.
      role: disabled ? 'link' : undefined,
      'aria-current': active ? 'page' : undefined,
      'aria-disabled': disabled ? 'true' : undefined,
      tabIndex: disabled ? 0 : tabIndex,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        baseProps.onClick?.(event);
        onClick?.(event);
      },
      className: cn(
        'asu:relative asu:mb-1 asu:flex asu:items-center asu:gap-3 asu:overflow-hidden asu:rounded-md asu:px-3 asu:py-2.5 asu:text-sm asu:leading-5 asu:text-foreground asu:whitespace-nowrap',
        'asu:hover:bg-sidebar-accent',
        active && 'asu:bg-sidebar-accent asu:font-medium',
        disabled && 'asu:opacity-50 asu:cursor-not-allowed',
        baseProps.className,
        className
      ),
      'data-slot': 'sidebar-item',
    },
    content
  );

  if (showReason) {
    return (
      <>
        <Tooltip>
          <TooltipTrigger render={element} />
          <TooltipContent>{disabledReason}</TooltipContent>
        </Tooltip>
        <span id={reasonId} className="asu:sr-only" data-slot="sidebar-item-reason">
          {disabledReason}
        </span>
      </>
    );
  }

  return element;
}

export { Sidebar, SidebarGroup, SidebarItem };
