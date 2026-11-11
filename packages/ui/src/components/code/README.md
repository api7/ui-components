# Code and CodeBlock

Import `Code`, `CodeBlock` and `useClipboard` from `@api7/ui-components`.

## Inline code

`Code` renders a semantic `<code>` element with a monospace font and a muted background. Its `children` is a string. Native code attributes, `ref` and `className` go to that element. Set `copyable` to add a keyboard-accessible copy button. Long values wrap within their container.

```tsx
<p>Run <Code>npm install</Code> before building.</p>
<Code copyable>npm run build</Code>
<Code copyable copyValue="example-identifier-0001">example…0001</Code>
```

## Code blocks

`CodeBlock` renders a `<pre><code>` inside a full-width container, with a copy button on the right. Native div attributes, `ref` and `className` go to the container. The default language is plain text, line numbers are hidden, long lines scroll horizontally and copying is enabled.

```tsx
<CodeBlock code={'npm install\nnpm run build'} language="shell" showLineNumbers />
<CodeBlock code={JSON.stringify({ enabled: true }, null, 2)} language="json" copyable={false} />
<CodeBlock code={longCommand} language="shell" wrapLines />
<CodeBlock code={output} preProps={{ 'aria-label': 'Build output', style: { maxHeight: 240 } }} />
```

| Prop              | Behavior                                                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `code`            | Required source string. Empty strings render an empty block.                                                                                                                                                     |
| `language`        | Syntax highlighting for Bash (`shell`, `sh`), JSON, YAML (`yml`), Lua, JavaScript (`js`), TypeScript (`ts`), markup (`html`, `xml`) and CSS. Names are case-insensitive. Unknown languages render as plain text. |
| `showLineNumbers` | Show line numbers, starting at 1. Numbers are hidden from assistive technology and excluded from text selection. Defaults to `false`.                                                                            |
| `wrapLines`       | Wrap long lines, including strings without spaces. Defaults to `false`.                                                                                                                                          |
| `copyable`        | Show the copy button. Defaults to `true` for CodeBlock and `false` for Code.                                                                                                                                     |
| `copyValue`       | Copy this string instead of the displayed source. An explicit empty string is respected.                                                                                                                         |
| `preProps`        | Native attributes, `ref`, `className` and `style` for the scrollable `<pre>`. It is keyboard-focusable by default.                                                                                               |

Highlighting uses a limited set of Refractor grammars and React text nodes, so source is never injected as HTML. Colors use semantic tokens and follow the nearest `data-theme` attribute, including highlighting for YAML keys and Shell parameters and variables. Copying preserves the original source, including indentation, blank lines and line endings, without adding line numbers.

## Copy feedback and clipboard access

Both components show a check icon and announce success only after copying succeeds. Feedback resets after two seconds or when the copy value changes. On failure, the button shows an error icon and announces a retry message. Its accessible label and title follow the same state.

`ConfigProvider` provides English and Simplified Chinese labels. Override them with `messages={{ code: { copy: 'Copy snippet', copied: 'Copied', copyError: 'Copy failed. Try again.' } }}`.

`useClipboard({ timeout: 2000 })` supports custom copy controls. It returns `copy(text): Promise<boolean>`, `status` (`idle`, `copying`, `copied`, `error`), `error` (`Error | null`) and `reset()`. Call `copy` from a user action. New calls and `reset` invalidate feedback from older pending requests; unmounting clears pending feedback and timers. The hook first tries the Clipboard API, then a selection-based fallback for older browsers and insecure contexts. Browser permissions may prevent both paths; `copy` then resolves to `false` and exposes the error for the application to display.

```tsx
function CopyValue({ value }: { value: string }) {
  const { copy, status } = useClipboard();
  return <Button onClick={() => void copy(value)}>{status === 'copied' ? 'Copied' : 'Copy value'}</Button>;
}
```
