# @api7/ui-components

API7 React component library built on [Base UI](https://base-ui.com) and Tailwind CSS v4. It ships a precompiled stylesheet, so an application does not need Tailwind CSS to use it.

## Installation

```sh
npm install @api7/ui-components react-day-picker lucide-react
# or
pnpm add @api7/ui-components react-day-picker lucide-react
# or
yarn add @api7/ui-components react-day-picker lucide-react
```

The package expects these peer dependencies in the application:

| Package                 | Version   | Needed for                                                                                                                                                    |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `react`, `react-dom`    | `^19`     | Everything                                                                                                                                                    |
| `lucide-react`          | `^1`      | Icons used inside components                                                                                                                                  |
| `react-day-picker`      | `^10.0.1` | Required. `Calendar`, `DatePicker` and `DateRangePicker` import it, and the package declares it as a required peer, so install it even if you do not use them |
| `@tanstack/react-form`  | `^1.33.0` | `@api7/ui-components/form` (optional)                                                                                                                         |
| `@tanstack/react-table` | `^9.0.0`  | `@api7/ui-components/data-table` (optional)                                                                                                                   |

Add the optional ones only if you import those entry points.

## Quick start

1. Import the stylesheet once, in the entry file of the application, before your own styles:

   ```ts
   import '@api7/ui-components/styles.css';
   ```

2. Load a font for `--asu-font-sans`. It is Inter by default. For example, install `@fontsource-variable/inter` (`npm install @fontsource-variable/inter`) and import it in the same entry file:

   ```ts
   import '@fontsource-variable/inter';
   ```

   To use another font, override the variable:

   ```css
   :root {
     --asu-font-sans: 'Your Font', sans-serif;
   }
   ```

3. Use the components. Render `Toaster` once if you use `toast`, and wrap the application in `ConfigProvider` if you need a locale other than `en-US`:

   ```tsx
   import { Button, ConfigProvider, Toaster, toast } from '@api7/ui-components';

   export function App() {
     return (
       <ConfigProvider locale="zh-CN">
         <Button onClick={() => toast.success('Saved', { description: 'Your changes were stored.' })}>Save</Button>
         <Toaster />
       </ConfigProvider>
     );
   }
   ```

`ConfigProvider` accepts `locale` (`en-US` or `zh-CN`) and `messages`, an object that overrides the built-in texts, such as the loading label of a button or a spinner, the close buttons, the empty state of the data table and the pagination labels. Define `messages` at module scope or memoize it.

## Entry points

| Import                           | Contents                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@api7/ui-components`            | Components, `toast` and `Toaster`, `ConfigProvider`, `useLocale` and `useMessages`                            |
| `@api7/ui-components/form`       | Form components built on TanStack Form                                                                        |
| `@api7/ui-components/data-table` | The data table built on TanStack Table                                                                        |
| `@api7/ui-components/tokens`     | Design token data (`palette`, `themes`, `FAMILIES`, `STEPS` and the contrast helpers) for documentation pages |
| `@api7/ui-components/styles.css` | The precompiled stylesheet                                                                                    |

The package is ESM only. Component modules keep their `"use client"` directive, so the components work in a React Server Components setup such as the Next.js app router.

## Buttons

`Button` takes a `variant`: `primary` (the default), `secondary`, `outline`, `ghost`, `destructive` or `link`. It takes a `size`: `sm`, `md` (the default), `lg` or `icon`. `loading` disables the button and shows a spinner, and `loadingLabel` sets the text that screen readers announce.

```tsx
import { Button } from '@api7/ui-components';

export function Actions() {
  return (
    <>
      <Button>Save</Button>
      <Button variant="outline" size="sm">
        Cancel
      </Button>
      <Button variant="destructive" loading loadingLabel="Deleting">
        Delete
      </Button>
    </>
  );
}
```

A link that looks like a button is an ordinary anchor or router link styled with `buttonVariants`. Give it `data-slot="button"` so the library's CSS reset applies to it:

```tsx
import { buttonVariants } from '@api7/ui-components';

export function DocsLink() {
  return (
    <a href="/docs" data-slot="button" className={buttonVariants({ variant: 'outline' })}>
      Docs
    </a>
  );
}
```

## Spinners

`Spinner` is an SVG that spins, and it is a status, so a screen reader announces it. It takes a `size`: `xs`, `sm`, `md` (the default) or `lg`. Its colour is the text colour, so set it with a `text-*` class, and any other `className` is merged onto the SVG.

```tsx
import { Spinner } from '@api7/ui-components';

<div className="flex justify-center py-12">
  <Spinner />
</div>;
```

Things worth knowing before you build on it:

- The announced name is the `spinner.label` message of the `ConfigProvider`, and an `aria-label` on the spinner replaces it, for example to say what is loading.
- The spinner mounts together with the loading state, and whether a screen reader announces a status that is inserted into the page is up to the screen reader. To make the loading state reliably announced, set `aria-busy` or `aria-live="polite"` on a container that is already on the page and put the spinner inside it.
- It does not wrap other elements. To spin your own icon, add `animate-spin` to it.
- It stops spinning when the user prefers reduced motion, and then shows the static icon.
- It does not position itself. A loading overlay over a table or a card is built where you use it, with the layout that place needs. `Button` has its own `loading` prop, use that for a button.

## Progress bars

`Progress` shows how far a task has come. It takes a `value` between `min` (0) and `max` (100), and a `null` value makes the bar indeterminate, for a task whose length is unknown. It takes a `size`: `xs`, `sm` (the default) or `md`, which are 4, 6 and 8px high. It takes a `variant`: `default`, `success`, `warning` or `destructive`, the colour of the fill. The bar fills the width of its container, so set the width on the container or with `className`.

```tsx
import { Progress } from '@api7/ui-components';

<div className="flex flex-col gap-1">
  <div className="flex justify-between text-xs">
    <span id="cores-label">Cores</span>
    <span>45 / 100</span>
  </div>
  <Progress value={45} aria-labelledby="cores-label" />
</div>;
```

Things worth knowing before you build on it:

- There is no default accessible name, because only you know what is progressing. Give the bar an `aria-label`, or an `aria-labelledby` that points at the text next to it, as above.
- The label and the numbers around a bar are laid out where you use it. There is no label or value part.
- The variant is a fixed colour. A bar that changes colour as it fills, such as a quota that turns red near its limit, is a `variant` that you compute from the value where you use it.
- An indeterminate bar slides a segment along the track. When the user prefers reduced motion it shows the whole track at half opacity instead of a static segment, so it is not read as a partial value. The width of a determinate bar is animated too, and that stops as well.
- The fill uses the text colour of each tone (`primary-text`, `success-foreground`, `warning-foreground` and `destructive-text`), because those stay 3:1 against the track in both themes, and the plain tone colours do not.

## Forms

`@api7/ui-components/form` wraps TanStack Form. `useAppForm` returns a form whose `AppField` hands you ready made fields: `TextField`, `TextareaField`, `NumberField`, `SelectField`, `ComboboxField`, `DatePickerField`, `DateRangePickerField`, `CheckboxField`, `SwitchField` and `RadioGroupField`:

```tsx
import { Button } from '@api7/ui-components';
import { useAppForm } from '@api7/ui-components/form';

export function NameForm({ onSave }: { onSave: (name: string) => void }) {
  const form = useAppForm({
    defaultValues: { name: '' },
    onSubmit: ({ value }) => onSave(value.name),
  });

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="name" validators={{ onChange: ({ value }) => (value ? undefined : 'Name is required') }}>
        {(field) => <field.TextField label="Name" />}
      </form.AppField>
      <Button type="submit">Save</Button>
    </form>
  );
}
```

Validators are the ones of TanStack Form, so a function or a Standard Schema such as a zod schema both work. A string returned by a validator is shown under the field.

## Joining a field and a button

`InputGroup` joins an `Input` with a `Button` or an `InputGroupAddon` into one control. The group draws no border, ring or state of its own. Each part keeps its own border, hover, focus, invalid and disabled styling, and they touch with one divider between them, so the field and the button read as one. Only the outer corners of the group are round. An `Input` and a `Button` that stand alone are not changed.

```tsx
import { Button, Input, InputGroup, InputGroupAddon } from '@api7/ui-components';

export function TokenField({ token, onCopy }: { token: string; onCopy: () => void }) {
  return (
    <InputGroup>
      <Input aria-label="Token" readOnly value={token} />
      <Button variant="outline" onClick={onCopy}>
        Copy
      </Button>
    </InputGroup>
  );
}

export function HostField() {
  return (
    <InputGroup>
      <InputGroupAddon>https://</InputGroupAddon>
      <Input aria-label="Host" />
      <InputGroupAddon>.example.com</InputGroupAddon>
    </InputGroup>
  );
}
```

The parts are the direct children of the group, in any order. An `InputGroupAddon` is a block with the muted background of the legacy console for text, an icon or a button, and a `Button` inside it loses its own surface. The state belongs to the part that has it: a focused field is framed alone, a button keeps the focus it has when it stands alone (a ring for the keyboard, none for a click), and an invalid field (`aria-invalid`, or a `Field` that is invalid) has the invalid border on the field only, as a disabled field has the disabled background on the field only. An outline button has the border colour of an input. A button with a fill (`primary`, `secondary` or `destructive`) keeps its own edge: at rest the border of the field toward it is transparent, so no line crosses the fill. The group is 32px high like an `Input`, and the parts stretch to that height, so they take no height of their own. Put the group inside a `Field` and a `FieldLabel` labels the field in it as it does any `Input`.

## Description lists

`DescriptionList` shows read-only label and value pairs, such as the fields of a detail page. It is composed from `DescriptionListItem`, `DescriptionListLabel` and `DescriptionListValue`, and there is no data array prop. To render a list of records, map over them where you use it, and filter out the ones you do not want to show there too.

```tsx
import {
  DescriptionList,
  DescriptionListItem,
  DescriptionListLabel,
  DescriptionListValue,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@api7/ui-components';
import { Info } from 'lucide-react';

export function GatewayDetails({ gateway }: { gateway: { id: string; name: string; verifyTls: boolean } }) {
  return (
    <DescriptionList variant="outline" columns={2}>
      <DescriptionListItem colSpan={2}>
        <DescriptionListLabel>ID</DescriptionListLabel>
        <DescriptionListValue>{gateway.id}</DescriptionListValue>
      </DescriptionListItem>
      <DescriptionListItem>
        <DescriptionListLabel>Name</DescriptionListLabel>
        <DescriptionListValue>{gateway.name}</DescriptionListValue>
      </DescriptionListItem>
      <DescriptionListItem>
        <DescriptionListLabel>
          Verify TLS
          <Tooltip>
            <TooltipTrigger aria-label="About Verify TLS">
              <Info />
            </TooltipTrigger>
            <TooltipContent>Verify the certificate of the upstream server.</TooltipContent>
          </Tooltip>
        </DescriptionListLabel>
        <DescriptionListValue>{gateway.verifyTls ? 'Enabled' : 'Disabled'}</DescriptionListValue>
      </DescriptionListItem>
    </DescriptionList>
  );
}
```

`variant` is `default`, a list without borders, or `outline`, which reproduces the bordered grid of the legacy console detail pages with a tinted label column. `columns` is how many label and value pairs sit on one row and defaults to 1. An item takes a `colSpan` to span several of them. A fractional `columns` or `colSpan` is rounded down, one that is below 1 or not a number counts as 1, and a `colSpan` larger than `columns` is reduced to `columns`.

Things worth knowing before you build on it:

- The markup is a `dl`, and every item is a `div` that holds one `dt` and one `dd`. The label and the value are adjacent siblings, so a test can take the value of a label with its next sibling. There is no row element, because the browser lays the items out with CSS grid, so select the items, not rows.
- A row that is not filled, for example the third item with `columns={2}`, leaves the rest of the row empty. The last item does not stretch.
- The label column is 160px wide, as in the legacy console. Set `--asu-description-list-label-width` in `style` or `className` on the list to change it.
- A value can hold any content. It grows with its content and long text wraps, so do not give a value a fixed height.
- A tooltip in a label is a `Tooltip` you place there, and its trigger needs an accessible name, as it does anywhere else.

## Theming

Theme colors, radii and the font are CSS variables with the `--asu-` prefix, for example `--asu-primary`. The light values are defined on `:root, [data-theme=light]` and the dark values on `[data-theme=dark]`. To change the palette, override the variables on those selectors in a stylesheet that comes after the library stylesheet, because the selectors have the same specificity and the later rule wins.

### Dark mode

Set `data-theme="dark"` on `<html>` and every component renders dark, including popups, dialogs, drawers and toasts, because they are rendered into `<body>` and inherit from `<html>`. Without the attribute, or with any value other than `dark`, the light theme applies. Removing the attribute or changing its value restyles the page at once, there is no library state to keep in step.

The library only reads the attribute. It never follows `prefers-color-scheme`, never stores anything and never writes to `document`, so an application without a dark design does not turn dark because a visitor's browser prefers it. Choosing the theme, remembering it and following the system, if the application wants that, are the application's job. With [next-themes](https://github.com/pacocoursey/next-themes) it is `<ThemeProvider attribute="data-theme" defaultTheme="light" enableSystem={false}>`, and the same works with any code that sets the attribute.

`color-scheme` follows the theme as well, so scrollbars and native form controls match.

#### A region with another theme

`data-theme="light"` or `data-theme="dark"` on any element sets the color variables and the `color-scheme` of everything inside it, and the nearest ancestor wins, so a dark page can hold a light region and the other way round. This works for the color variables and for the `dark:` styles of components alike. The one case plain CSS cannot express is a dark element inside a light element inside a dark element: the innermost dark element is read as light in the `dark:` styles, though its variables are right.

The attribute does not paint a background or a text color, so a region that should look like a page of its own needs `bg-background text-foreground` (or your own rules) on it. A popup is rendered into `<body>`, so it follows `<html>`, not the region that opened it. To theme a popup, put the attribute on the popup element itself (`<PopoverContent data-theme="light">`, which works for the content of Popover, Menu, Select, Combobox, Tooltip, Dialog and Drawer, because each passes its props to the popup element), or on an element inside the popup's content, which then applies to what it wraps.

#### Writing dark styles in a component

A component styles itself with semantic tokens, and each token has a light and a dark value, so most components need nothing for dark mode. When a dark theme needs a different treatment than a token swap, a component may add an `asu:dark:` class, and only together with semantic tokens (`asu:dark:bg-input/30`). A raw palette step behind `asu:dark:` is allowed only in `badge.tsx`, which is the one component that uses palette steps, and each Badge color has its steps for both themes in `BADGE_STEPS` in `src/tokens/contrast.ts`. A brand color has two tokens because a fill and a text color need different lightness in dark: `primary` and `destructive` are fills (with `primary-foreground` on top), while `primary-text` and `destructive-text` are for text and icons on a surface, such as the Button link variant, a selected Tab, error text or the destructive menu item. They equal the fill in light. Prefer a token to `asu:dark:` wherever the token can carry the difference. `src/theme-classes.test.ts` enforces these rules. The values of the dark tokens are in `src/tokens/semantic.ts`, and every text and surface pair of both themes is tested for WCAG AA in `src/tokens/contrast.test.ts`.

`className` on a component is passed to its element for your own classes. The library's component rules are not placed in a cascade layer, so styles of yours that are in a layer, such as the utilities of Tailwind CSS, cannot override what a component already sets. Your own rules that are not in a layer compete by specificity and source order as usual, so import the library stylesheet first, as the quick start says, and use a selector that is specific enough.

### Using it next to Tailwind CSS

Every utility class in the library carries the `asu:` prefix and every variable the `--asu-` prefix, so an application that uses Tailwind itself can load both without clashes.

The CSS reset applies only inside library components (`[data-slot]` elements and their descendants), so the rest of the page keeps its own styles.
