'use client';

import { cn } from '@/lib/cn';
import type { ComponentProps } from 'react';

// The parts keep their own border, hover and focus, so what answers the pointer or the keyboard is the part itself and not the
// group. This is how Chakra joins an input and its addons.
// - The input is positioned and its neighbours are not, so the input is painted over them and its whole border and ring show.
// - A neighbour is pulled one pixel under the input and its border on that side is transparent, so the border of the input is
//   the divider. A button with a fill is not pulled under the field, and at rest the border of the field toward it is transparent
//   too, so no grey line crosses the fill. A field that has focus or is invalid keeps its whole border.
// - A part that has keyboard focus is raised, and the group is a stacking context of its own, so the raise stays inside it. A
//   button keeps the ring it has when it stands alone, on all four sides, so it is raised to show the side over the field, and
//   the border of that side is an ordinary one while it has focus, so the border of the field does not show through the ring.
// - Only the outer corners of the group are round.
// The class names are written out, because Tailwind reads them from the source text. The rules select the parts by `data-slot`,
// which keeps `Input` and `Button` unchanged when they stand alone.
const groupParts = [
  'asu:isolate',
  'asu:[&>[data-slot]]:h-auto asu:[&>[data-slot]]:rounded-none',
  'asu:[&>[data-slot]:first-child]:rounded-l-sm asu:[&>[data-slot]:last-child]:rounded-r-sm asu:[&>[data-slot]:not(:first-child)]:-ml-px',
  'asu:[&>[data-slot=input]]:relative asu:[&>[data-slot=input]]:flex-1 asu:[&>[data-slot=input]]:focus-visible:z-10',
  'asu:[&>[data-slot=button]]:focus-visible:relative asu:[&>[data-slot=button]]:focus-visible:z-10',
  'asu:[&>[data-slot=input]+[data-slot][data-slot]]:border-l-transparent asu:[&>[data-slot][data-slot]:has(+[data-slot=input])]:border-r-transparent',
  'asu:[&>[data-slot=input]:not(:focus-visible):not([aria-invalid=true]):has(+[data-slot=button]:is([data-variant=primary],[data-variant=secondary],[data-variant=destructive]))]:border-r-transparent asu:[&>[data-slot=input]+[data-slot=button]:is([data-variant=primary],[data-variant=secondary],[data-variant=destructive])]:ml-0',
  'asu:[&>[data-slot=button]:is([data-variant=primary],[data-variant=secondary],[data-variant=destructive])+[data-slot=input]:not(:focus-visible):not([aria-invalid=true])]:border-l-transparent asu:[&>[data-slot=button]:is([data-variant=primary],[data-variant=secondary],[data-variant=destructive])+[data-slot=input]]:ml-0',
  // An outline button has the border colour of an input, so it reads as a part of the same control, and it keeps that colour on the
  // side toward the field while it has focus. A button with a fill keeps its own border.
  'asu:[&>[data-slot=button][data-variant=outline]]:border-input',
  'asu:[&>[data-slot=input]+[data-slot=button][data-variant=outline]:focus-visible]:border-l-input asu:[&>[data-slot=button][data-variant=outline]:focus-visible:has(+[data-slot=input])]:border-r-input',
].join(' ');

export type InputGroupProps = ComponentProps<'div'>;

/** Joins an `Input` and a `Button` or an `InputGroupAddon` into one control: they touch, share one divider, and each keeps its own hover and focus. */
function InputGroup({ className, ...props }: InputGroupProps) {
  return (
    <div
      className={cn('asu:flex asu:h-8 asu:w-full asu:items-stretch', groupParts, className)}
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
        'asu:flex asu:shrink-0 asu:items-center asu:border asu:border-input asu:bg-muted asu:px-3 asu:text-sm asu:text-muted-foreground',
        // A button inside fills the block and loses its own surface. Its ring is drawn inside, because the block clips it.
        'asu:overflow-hidden asu:[&_[data-slot=button]]:-mx-3 asu:[&_[data-slot=button]]:h-full asu:[&_[data-slot=button]]:rounded-none asu:[&_[data-slot=button]]:border-0 asu:[&_[data-slot=button]]:focus-visible:ring-inset asu:[&_[data-slot=button]]:focus-visible:ring-ring asu:[&_[data-slot=button]]:bg-transparent asu:[&_[data-slot=button]]:text-foreground asu:[&_[data-slot=button]]:hover:bg-accent',
        className
      )}
      {...props}
      data-slot="input-group-addon"
    />
  );
}

export { InputGroup, InputGroupAddon };
