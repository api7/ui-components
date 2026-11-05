# FileUpload

`FileUpload` selects local files, displays the selection with remove buttons, and optionally shows upload progress. It does not read files, encode content or make network requests. The caller receives `File[]` through `onValueChange` and owns those operations. Import the component and its types from `@api7/ui-components`.

```tsx
import { FileUpload, LabeledField } from '@api7/ui-components';
import { useState } from 'react';

function OpenAPIFile() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <LabeledField label="OpenAPI file" description="JSON or YAML, up to 1 MiB.">
      <FileUpload value={files} onValueChange={setFiles} accept=".json,.yaml,.yml" maxSize={1024 * 1024}>
        Choose OpenAPI file
      </FileUpload>
    </LabeledField>
  );
}
```

## Selection and validation

Omit `value` for an uncontrolled selection, optionally seeded by `defaultValue`. Passing the `value` key makes the component controlled; pass `[]` to clear it. Single-file mode replaces the previous file only when a valid file is selected. `multiple` appends valid files and `maxFiles` limits the total selection. Files with identical name, size, type and last-modified time are skipped in multiple mode. Cancelling the picker leaves the selection and validation messages unchanged. The native input resets after every selection, so the same file can be selected again to retry an operation.

`accept` uses the native comma-separated syntax: case-insensitive extensions such as `.pem` or `.tar.gz`, MIME types such as `image/png`, and wildcards such as `image/*`. It filters the picker and is checked again after selection. Files without a MIME type need an extension rule to match. `minSize` and `maxSize` are inclusive byte limits; use `minSize={1}` to reject empty files. Set `maxFiles` to a positive integer when using multiple selection.

`validateFile(file)` can return a custom error message. Validation runs in this order: type, size, custom validator, total count. `onFileReject` receives rejected files with a `code` and translated `message`. A mixed batch retains valid files and reports rejected ones. A completely rejected batch preserves the previous selection. Errors appear below the control and are associated with its trigger. Validation here is for user feedback; validate file content at the application's upload boundary too.

## Reading, uploads and previews

Read text with `file.text()`, read a data URL with `FileReader`, or append the file to the application's `FormData`. The internal input is a picker, not a native form submission field. The displayed filenames are not submitted as file data. Use `loading` to prevent selection and removal while reading, validating asynchronously or uploading. `progress={65}` displays a percentage; omitted or `null` progress is indeterminate. Use `error` for a read or upload failure, and clear it when starting a new attempt.

`showFileList={false}` gives a standalone upload button for a certificate editor or an application-owned preview. `renderFile(file)` replaces the default icon and filename while retaining the remove button. For local images, create an object URL in an effect and revoke it on cleanup. Already uploaded URLs and filenames belong to the caller; render their existing preview beside the picker and clear that state when replacing or removing the resource. The Storybook Logo and Certificate examples demonstrate local previews and text import.

## Labels and appearance

The trigger supports keyboard activation and returns focus to itself after removal. Inside `LabeledField`, the label, description and field errors are associated with the trigger, and the accessible name of the trigger is the field label followed by the trigger text, such as "Certificate Select file", so the visible text is part of the name. A `triggerProps` `aria-labelledby` replaces that name. Use `children` to replace the default trigger text, and `triggerProps` for its `id`, `ref`, `onBlur`, accessible name, button variant or size. `className` styles the wrapper. Built-in messages, remove labels and progress labels use `ConfigProvider`'s English or Chinese dictionary and can be overridden through `messages.fileUpload`.

The component uses a compact button and file rows. It does not provide a drop zone or automatic image preview.
