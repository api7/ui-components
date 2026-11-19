# Toast

Mount `Toaster` once near the application root and call `toast.success`, `toast.info`, `toast.warning`, `toast.error` or `toast.loading` from anywhere. `toast.promise` updates a notification as a promise settles. `toast.dismiss(id)` closes one notification; omit the ID to close all. If several `Toaster` instances are mounted, the first one renders and later ones take over when it unmounts.

```tsx
import { Button, Toaster, toast } from '@api7/ui-components';

export function Notifications() {
  return (
    <>
      <Button onClick={() => toast.success('Saved', { description: 'Your changes are available.' })}>Save</Button>
      <Toaster />
    </>
  );
}
```

## Placement and lifetime

`position` defaults to `top-right` and supports six positions:

| Left          | Center          | Right          |
| ------------- | --------------- | -------------- |
| `top-left`    | `top-center`    | `top-right`    |
| `bottom-left` | `bottom-center` | `bottom-right` |

At any top position, new notifications appear at the top and older ones move down. At any bottom position, new notifications appear at the bottom and older ones move up. DOM and keyboard order remain newest first in all positions. The viewport stays 16 px from the selected edges; center positions are horizontally centered in the window. It is 360 px wide by default and capped at the window width minus 32 px. A custom width keeps this cap unless the consumer overrides `max-width` too, and center positions remain centered as the width changes.

`limit` defaults to 3. Older notifications beyond the limit stay mounted but hidden and inert. `duration` is set per notification in milliseconds: success, info and warning default to 3000, error to 15000, and loading to 0. Set `duration: 0` to keep a notification until dismissed. Hovering or focusing the notification region pauses auto-dismissal. Press `F6` to focus the region, then `Tab` to reach a notification and its controls.

## Slot props

`slotProps` accepts the following typed properties. Each notification slot accepts either a props object or a function receiving `{ id, type }`. The function runs when the notification renders, including when `toast.promise` changes its type. The viewport is shared and accepts a props object only.

| Slot          | Element  | Customization                                                                 |
| ------------- | -------- | ----------------------------------------------------------------------------- |
| `viewport`    | `div`    | Width, spacing, accessible name, events and ref.                              |
| `root`        | `div`    | Background, border, radius, padding, events, ref and `swipeDirection`.        |
| `icon`        | `svg`    | Icon size, color, SVG attributes and ref.                                     |
| `title`       | `h2`     | Typography, attributes, events and ref.                                       |
| `description` | `p`      | Typography, spacing, attributes, events and ref.                              |
| `close`       | `button` | Button styles, children, events, ref and Base UI's `render` composition prop. |

All slots accept `aria-*` and `data-*` attributes. `className` is a string, and `style` is an inline style object; use a slot function for per-type values. Class names merge through the library's `cn` utility, so a later conflicting Tailwind utility replaces the default. Inline styles merge with Base UI's internal styles, with caller values winning. Other supplied attributes override the defaults; the `data-slot` markers on the viewport and root remain library-owned. The viewport and notification structure, title and description contents are managed by `Toaster`; set notification text through the imperative methods.

Event handlers are composed by Base UI, with the caller's handler before the internal handler. Normal handlers preserve focus, announcements and dismissal. Calling `event.preventBaseUIHandler()` explicitly opts out of subsequent Base UI handlers. Forwarded refs are merged with internal refs. The status icon uses ordinary SVG events and its ref points to the SVG.

## Custom close control and disabled swipe

Use `slotProps.root.swipeDirection: []` to disable swipe dismissal. Otherwise Base UI defaults to downward and rightward swipes; an individual direction or array of directions can be supplied.

The close slot's `render` prop accepts an element or render function. An element receives merged props and refs automatically: its styles and attributes take precedence over the close slot, its classes are combined with the slot classes, its event handlers run first, and both refs receive the button. A render function receives the composed props, including the ref, accessible name, children, styles and handlers. Spread all of them onto the actual button or onto a component that forwards them. Wrapping that button in a Tooltip is supported. Keep a native button, or set `nativeButton: false` on the close slot when deliberately rendering a non-button control. These follow [Base UI's composition rules](https://base-ui.com/react/handbook/composition).

```tsx
import { Button, Toaster, Tooltip, TooltipContent, TooltipTrigger } from '@api7/ui-components';

export function CustomToaster() {
  return (
    <Toaster
      position="bottom-right"
      slotProps={{
        viewport: { className: 'w-120', 'data-testid': 'notifications' },
        root: ({ type }) => ({
          swipeDirection: [],
          className: `rounded-xl border bg-background p-4 pr-12 wrap-anywhere ${type === 'error' ? 'border-destructive' : 'border-border'}`,
        }),
        icon: { className: 'size-5' },
        title: { className: 'text-base font-semibold' },
        description: { className: 'mt-1 text-muted-foreground' },
        close: {
          className: 'top-2 right-2 size-8',
          render: (props) => (
            <Tooltip>
              <TooltipTrigger render={<Button {...props} variant="ghost" size="icon" />} />
              <TooltipContent positionerProps={{ style: { zIndex: 1020 } }}>Dismiss notification</TooltipContent>
            </Tooltip>
          ),
        },
      }}
    />
  );
}
```

The tooltip's `positionerProps` places its portal above the Toast viewport's default z-index of 1010, so neighboring notifications do not cover it. Semantic colors adapt to the application's `data-theme`. `wrap-anywhere` allows long URLs and identifiers to wrap within narrow viewports. Avoid overriding the responsive width cap or the root's `data-limited` visibility unless you also handle those constraints.

## Localization

`ConfigProvider` supplies `toast.close` and `toast.notifications`. English defaults are `Close` and `Notifications`; Simplified Chinese defaults are `关闭` and `通知`. Each omitted message falls back to the selected locale, including existing dictionaries that supply only `toast.close`. The notifications key is optional in `Messages`, and always present in `ResolvedMessages`.

```tsx
import { ConfigProvider, Toaster } from '@api7/ui-components';

const messages = { toast: { notifications: '工作区通知' } };

export function LocalizedToaster() {
  return (
    <ConfigProvider locale="zh-CN" messages={messages}>
      <Toaster />
    </ConfigProvider>
  );
}
```

An explicit `slotProps.viewport['aria-label']` or `slotProps.close['aria-label']` takes precedence over the configured message. Custom close controls retain the localized label when they forward the supplied props.
