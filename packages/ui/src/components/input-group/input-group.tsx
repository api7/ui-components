'use client';

import { cn } from '@/lib/cn';
import { controlFocusWithin, controlSurface } from '@/lib/control';
import type { ComponentProps } from 'react';

// The group draws the one border, the one corner radius and the one focus ring, so the `Input` and the `Button` inside lose
// their own. The rules select the children by `data-slot`, which keeps `Input` and `Button` unchanged when they stand alone.
// A child has no height of its own and stretches over the inside of the border, so it never overflows it.
const groupChildren = [
  'asu:[&>[data-slot=input]]:h-auto asu:[&>[data-slot=input]]:flex-1 asu:[&>[data-slot=input]]:rounded-none asu:[&>[data-slot=input]]:border-0 asu:[&>[data-slot=input]]:bg-transparent asu:[&>[data-slot=input]]:focus-visible:ring-0',
  // A button is separated from what is before it by one divider that has the colour of the border of the group.
  'asu:[&>[data-slot=button]]:h-auto asu:[&>[data-slot=button]]:rounded-none asu:[&>[data-slot=button]]:border-input asu:[&>[data-slot=button]]:[border-width:0_0_0_1px]',
].join(' ');

export type InputGroupProps = ComponentProps<'div'>;

/** Joins an `Input` and a `Button` or an `InputGroupAddon` into one control: one border, one focus ring, one divider. */
function InputGroup({ className, ...props }: InputGroupProps) {
  return (
    <div
      className={cn(
        controlSurface,
        controlFocusWithin,
        'asu:flex asu:h-8 asu:items-stretch asu:overflow-hidden',
        // What the field inside is, the group shows: the invalid colour of the border and the ring, and the disabled background.
        'asu:has-[[data-slot=input][aria-invalid=true]]:border-destructive asu:has-[[data-slot=input][data-invalid]]:border-destructive',
        'asu:has-[[data-slot=input][aria-invalid=true]]:focus-within:ring-destructive/30 asu:has-[[data-slot=input][data-invalid]]:focus-within:ring-destructive/30',
        'asu:has-[[data-slot=input]:disabled]:bg-muted',
        groupChildren,
        className
      )}
      {...props}
      data-slot="input-group"
    />
  );
}

export type InputGroupAddonProps = ComponentProps<'div'>;

/**
 * A block of text, an icon or a button at the side of the field, on the muted background of the legacy console. A `Button`
 * inside it loses its own surface and fills the block. It is drawn with a divider on the side that faces the field.
 */
function InputGroupAddon({ className, ...props }: InputGroupAddonProps) {
  return (
    <div
      className={cn(
        'asu:flex asu:shrink-0 asu:items-center asu:border-input asu:bg-muted asu:px-3 asu:text-sm asu:text-muted-foreground',
        'asu:first:border-r asu:not-first:border-l',
        'asu:[&_[data-slot=button]]:-mx-3 asu:[&_[data-slot=button]]:h-full asu:[&_[data-slot=button]]:rounded-none asu:[&_[data-slot=button]]:border-0 asu:[&_[data-slot=button]]:bg-transparent asu:[&_[data-slot=button]]:text-foreground asu:[&_[data-slot=button]]:hover:bg-accent',
        className
      )}
      {...props}
      data-slot="input-group-addon"
    />
  );
}

export { InputGroup, InputGroupAddon };
