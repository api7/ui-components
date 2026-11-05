'use client';

import { Button, type ButtonProps } from '@/components/button/button';
import { Progress } from '@/components/progress/progress';
import { useMessages } from '@/config/config-provider';
import { useFieldLabelWithText } from '@/hooks/use-field-label-with-text';
import { cn } from '@/lib/cn';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { FileIcon, UploadIcon, XIcon } from 'lucide-react';
import { type ReactNode, useId, useRef, useState } from 'react';

export type FileUploadRejectionCode =
  'file-invalid-type' | 'file-too-large' | 'file-too-small' | 'too-many-files' | 'custom';

export interface FileUploadRejection {
  file: File;
  code: FileUploadRejectionCode;
  message: string;
}

export interface FileUploadProps {
  /** Controlled selection. Pass an empty array to clear it. */
  value?: readonly File[];
  defaultValue?: readonly File[];
  onValueChange?: (files: File[]) => void;
  onFileReject?: (rejections: FileUploadRejection[]) => void;
  /** Native accept syntax, also checked after selection: extensions, MIME types or MIME wildcards. */
  accept?: string;
  /** Appends files to the selection. The default single-file mode replaces the selected file. */
  multiple?: boolean;
  /** Maximum total number of files in multiple mode. */
  maxFiles?: number;
  /** Inclusive per-file size limits, in bytes. */
  minSize?: number;
  maxSize?: number;
  /** Return an error message to reject a file. Async content checks belong to the caller. */
  validateFile?: (file: File) => string | null | undefined;
  disabled?: boolean;
  /** Prevents selection and removal while the caller reads, validates or uploads files. */
  loading?: boolean;
  /** Upload percentage while loading. Omit it or pass null for indeterminate progress. */
  progress?: number | null;
  /** Trigger content. Defaults to the translated "Select file" or "Select files". */
  children?: ReactNode;
  /** Set false for a standalone upload button beside an editor or a custom preview. */
  showFileList?: boolean;
  /** Replaces the file icon and filename, while keeping the built-in remove button. */
  renderFile?: (file: File) => ReactNode;
  /** An external error, for example from reading or uploading a file. */
  error?: ReactNode;
  /** Props for the visible trigger, including id, ref, aria-label and onBlur. */
  triggerProps?: Omit<
    ButtonProps,
    | 'children'
    | 'disabled'
    | 'loading'
    | 'render'
    | 'nativeButton'
    | 'type'
    | 'onClick'
    | 'value'
    | 'defaultValue'
    | 'name'
  >;
  className?: string;
}

function acceptsFile(file: File, accept: string | undefined): boolean {
  const rules = accept
    ?.split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (!rules?.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

function isSameFile(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.type === b.type && a.lastModified === b.lastModified;
}

function FileUpload(props: FileUploadProps) {
  const {
    value,
    defaultValue = [],
    onValueChange,
    onFileReject,
    accept,
    multiple = false,
    maxFiles = Infinity,
    minSize,
    maxSize,
    validateFile,
    disabled = false,
    loading = false,
    progress = null,
    children,
    showFileList = true,
    renderFile,
    error,
    triggerProps,
    className,
  } = props;
  const {
    id: triggerId,
    ref: forwardedRef,
    'aria-describedby': ariaDescribedby,
    'aria-invalid': ariaInvalid,
    'aria-labelledby': ariaLabelledby,
    ...buttonProps
  } = triggerProps ?? {};
  const messages = useMessages().fileUpload;
  const [uncontrolledValue, setUncontrolledValue] = useState<readonly File[]>(defaultValue);
  const [rejections, setRejections] = useState<FileUploadRejection[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { ref: triggerRef, textId, labelledBy } = useFieldLabelWithText(ariaLabelledby);
  const errorId = useId();
  const listId = useId();
  const controlled = 'value' in props;
  const files = (controlled ? value : uncontrolledValue) ?? [];
  const unavailable = disabled || loading;
  const hasError = Boolean(error) || rejections.length > 0;

  function updateValue(next: File[]) {
    if (!controlled) setUncontrolledValue(next);
    onValueChange?.(next);
  }

  function selectFiles(selected: File[]) {
    if (unavailable || selected.length === 0) return;
    const next = multiple ? [...files] : [];
    const rejected: FileUploadRejection[] = [];
    const limit = multiple ? maxFiles : 1;
    let added = false;

    for (const file of selected) {
      let rejection: Omit<FileUploadRejection, 'file'> | undefined;
      if (!acceptsFile(file, accept)) {
        rejection = { code: 'file-invalid-type', message: messages.invalidType({ name: file.name, accept: accept! }) };
      } else if (maxSize !== undefined && file.size > maxSize) {
        rejection = { code: 'file-too-large', message: messages.tooLarge({ name: file.name, maxSize }) };
      } else if (minSize !== undefined && file.size < minSize) {
        rejection = { code: 'file-too-small', message: messages.tooSmall({ name: file.name, minSize }) };
      } else {
        const message = validateFile?.(file);
        if (message) rejection = { code: 'custom', message };
      }

      if (!rejection && multiple && next.some((existing) => isSameFile(existing, file))) continue;
      if (!rejection && next.length >= limit) {
        rejection = { code: 'too-many-files', message: messages.tooMany({ maxFiles: limit }) };
      }

      if (rejection) {
        rejected.push({ file, ...rejection });
      } else {
        next.push(file);
        added = true;
      }
    }

    setRejections(rejected);
    if (added) updateValue(next);
    if (rejected.length) onFileReject?.(rejected);
  }

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-2 text-sm text-foreground', className)}
      data-slot="file-upload"
      aria-busy={loading || undefined}
    >
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        disabled={unavailable}
        data-slot="file-upload-input"
        onChange={(event) => {
          const selected = Array.from(event.currentTarget.files ?? []);
          // Reset before notifying the caller so selecting the same file can retry a failed upload.
          event.currentTarget.value = '';
          selectFiles(selected);
        }}
      />
      <FieldPrimitive.Control
        id={triggerId}
        ref={forwardedRef}
        value={files.map((file) => file.name).join(', ')}
        disabled={unavailable}
        aria-invalid={hasError || ariaInvalid || undefined}
        aria-describedby={
          [ariaDescribedby, showFileList && files.length ? listId : undefined, hasError ? errorId : undefined]
            .filter(Boolean)
            .join(' ') || undefined
        }
        render={
          <Button
            variant="outline"
            {...buttonProps}
            aria-labelledby={labelledBy}
            ref={triggerRef}
            type="button"
            className={cn(
              'self-start aria-invalid:border-destructive aria-invalid:ring-destructive/40',
              triggerProps?.className
            )}
            disabled={unavailable}
            loading={loading}
            onClick={() => inputRef.current?.click()}
            data-slot="file-upload-trigger"
          >
            {!loading && <UploadIcon aria-hidden="true" />}
            <span id={textId}>{children ?? (multiple ? messages.selectFiles : messages.selectFile)}</span>
          </Button>
        }
      />
      {showFileList && files.length > 0 && (
        <ul
          id={listId}
          aria-label={messages.selectedFiles}
          className="flex min-w-0 flex-col gap-1"
          data-slot="file-upload-list"
        >
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              className="flex min-w-0 items-center gap-2 rounded-sm border border-input px-3 py-1"
              data-slot="file-upload-item"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {renderFile ? (
                  renderFile(file)
                ) : (
                  <>
                    <FileIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 break-all">{file.name}</span>
                  </>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6"
                aria-label={messages.remove({ name: file.name })}
                disabled={unavailable}
                data-slot="file-upload-remove"
                onClick={() => {
                  if (unavailable) return;
                  setRejections([]);
                  updateValue(files.filter((_, fileIndex) => fileIndex !== index));
                  triggerRef.current?.focus();
                }}
              >
                <XIcon aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {loading && <Progress value={progress} size="xs" aria-label={messages.progress} />}
      {hasError && (
        <div
          id={errorId}
          role="alert"
          className="text-sm break-all text-destructive-text"
          data-slot="file-upload-error"
        >
          {error || rejections.map((rejection, index) => <p key={index}>{rejection.message}</p>)}
        </div>
      )}
    </div>
  );
}

export { FileUpload };
