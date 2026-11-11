# PR 108 screenshot comparison

Actual Storybook pages, captured in Chrome at 1440 × 1000, English and light theme. Before library: `8b2bd76cae0847d22ca628cc0ca3e69a34910cb9`. After library: `714381c5a664042b3a302297e6d06d2c61b8a010`. The same new `WithoutSearchHint` story is overlaid on the before version to exercise the identical public configuration. No page DOM or screenshot pixels were modified.

The Cascader comparison shows the removal of the empty 17px header. The Anchor images verify the existing layout and selected section remain unchanged; its resize-loop regression is verified by the browser regression test, not by a static screenshot.

| Example | Before | After |
| --- | --- | --- |
| CodeBlock: YAML keys | ![Before](before-codeblock-yaml.png) | ![After](after-codeblock-yaml.png) |
| CodeBlock: Shell parameters | ![Before](before-codeblock-shell.png) | ![After](after-codeblock-shell.png) |
| Cascader: empty hint header removed | ![Before](before-cascader-empty-hint.png) | ![After](after-cascader-empty-hint.png) |
| Anchor: layout retained after navigating to Preferences | ![Before](before-anchor-layout.png) | ![After](after-anchor-layout.png) |
