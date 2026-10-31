'use client';

import { cn } from '@/lib/cn';
import { popupClassName, popupLayerClassName } from '@/lib/popup';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { CheckIcon, ChevronRightIcon } from 'lucide-react';

type WithClassName<P> = Omit<P, 'className'> & { className?: string };

const menuItemClassName =
  'flex h-13 cursor-default items-center gap-2 px-3 text-sm outline-none select-none data-highlighted:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0';

const destructiveItemClassName = 'text-destructive-text data-highlighted:bg-destructive-subtle';

const Menu = MenuPrimitive.Root;

export type MenuTriggerProps = WithClassName<MenuPrimitive.Trigger.Props>;

function MenuTrigger({ className, ...props }: MenuTriggerProps) {
  return <MenuPrimitive.Trigger className={className} {...props} data-slot="menu-trigger" />;
}

function positionerClassName(className: MenuPrimitive.Positioner.Props['className']) {
  return typeof className === 'function'
    ? (state: MenuPrimitive.Positioner.State) => cn(popupLayerClassName, className(state))
    : cn(popupLayerClassName, className);
}

export type MenuContentProps = WithClassName<MenuPrimitive.Popup.Props> & {
  side?: MenuPrimitive.Positioner.Props['side'];
  sideOffset?: MenuPrimitive.Positioner.Props['sideOffset'];
  align?: MenuPrimitive.Positioner.Props['align'];
  /** Additional positioning options, including alignment offset and fixed positioning. */
  positionerProps?: Omit<MenuPrimitive.Positioner.Props, 'children'>;
  /** Preserve child state while the menu is closed. */
  keepMounted?: MenuPrimitive.Portal.Props['keepMounted'];
};

function MenuContent({
  className,
  side = 'bottom',
  sideOffset = 4,
  align = 'end',
  positionerProps,
  keepMounted,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal keepMounted={keepMounted}>
      <MenuPrimitive.Positioner
        {...positionerProps}
        className={positionerClassName(positionerProps?.className)}
        side={positionerProps?.side ?? side}
        sideOffset={positionerProps?.sideOffset ?? sideOffset}
        align={positionerProps?.align ?? align}
      >
        <MenuPrimitive.Popup
          className={cn(popupClassName, 'min-w-40 py-1', className)}
          {...props}
          data-slot="menu-content"
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export type MenuItemProps = WithClassName<MenuPrimitive.Item.Props> & {
  variant?: 'default' | 'destructive';
};

function MenuItem({ className, variant = 'default', ...props }: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      className={cn(menuItemClassName, variant === 'destructive' && destructiveItemClassName, className)}
      {...props}
      data-slot="menu-item"
    />
  );
}

export type MenuSeparatorProps = WithClassName<MenuPrimitive.Separator.Props>;

function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return (
    <MenuPrimitive.Separator className={cn('my-1 h-px bg-border', className)} {...props} data-slot="menu-separator" />
  );
}

export type MenuGroupProps = WithClassName<MenuPrimitive.Group.Props>;

function MenuGroup({ className, ...props }: MenuGroupProps) {
  return <MenuPrimitive.Group className={className} {...props} data-slot="menu-group" />;
}

export type MenuGroupLabelProps = WithClassName<MenuPrimitive.GroupLabel.Props>;

function MenuGroupLabel({ className, ...props }: MenuGroupLabelProps) {
  return (
    <MenuPrimitive.GroupLabel
      className={cn('px-3 py-2 text-xs font-medium text-muted-foreground', className)}
      {...props}
      data-slot="menu-group-label"
    />
  );
}

export type MenuCheckboxItemProps = WithClassName<MenuPrimitive.CheckboxItem.Props>;

function MenuCheckboxItem({ className, children, ...props }: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem className={cn(menuItemClassName, className)} {...props} data-slot="menu-checkbox-item">
      <span className="flex size-4 shrink-0 items-center justify-center">
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export type MenuRadioGroupProps = WithClassName<MenuPrimitive.RadioGroup.Props>;

function MenuRadioGroup({ className, ...props }: MenuRadioGroupProps) {
  return <MenuPrimitive.RadioGroup className={className} {...props} data-slot="menu-radio-group" />;
}

export type MenuRadioItemProps = WithClassName<MenuPrimitive.RadioItem.Props>;

function MenuRadioItem({ className, children, ...props }: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem className={cn(menuItemClassName, className)} {...props} data-slot="menu-radio-item">
      <span className="flex size-4 shrink-0 items-center justify-center">
        <MenuPrimitive.RadioItemIndicator>
          <span className="inline-block size-2 rounded-full bg-current" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

const MenuSub = MenuPrimitive.SubmenuRoot;

export type MenuSubTriggerProps = WithClassName<MenuPrimitive.SubmenuTrigger.Props>;

function MenuSubTrigger({ className, children, ...props }: MenuSubTriggerProps) {
  return (
    <MenuPrimitive.SubmenuTrigger className={cn(menuItemClassName, className)} {...props} data-slot="menu-sub-trigger">
      {children}
      <ChevronRightIcon className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

export type MenuSubContentProps = WithClassName<MenuPrimitive.Popup.Props> & {
  side?: MenuPrimitive.Positioner.Props['side'];
  sideOffset?: MenuPrimitive.Positioner.Props['sideOffset'];
  align?: MenuPrimitive.Positioner.Props['align'];
  /** Additional positioning options, including alignment offset and fixed positioning. */
  positionerProps?: Omit<MenuPrimitive.Positioner.Props, 'children'>;
  /**
   * Preserve child state while the submenu is closed. Every ancestor menu content
   * must also use keepMounted to preserve this subtree (including dialogs it
   * opens) when selecting an item closes the parent menu.
   */
  keepMounted?: MenuPrimitive.Portal.Props['keepMounted'];
};

function MenuSubContent({
  className,
  side,
  sideOffset,
  align,
  positionerProps,
  keepMounted,
  ...props
}: MenuSubContentProps) {
  return (
    <MenuPrimitive.Portal keepMounted={keepMounted}>
      <MenuPrimitive.Positioner
        {...positionerProps}
        className={positionerClassName(positionerProps?.className)}
        side={positionerProps?.side ?? side}
        sideOffset={positionerProps?.sideOffset ?? sideOffset}
        align={positionerProps?.align ?? align}
      >
        <MenuPrimitive.Popup
          className={cn(popupClassName, 'min-w-40 py-1', className)}
          {...props}
          data-slot="menu-sub-content"
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
};
