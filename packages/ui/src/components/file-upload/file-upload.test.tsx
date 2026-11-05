import { FileUpload } from './file-upload';
import { LabeledField } from '@/components/field/labeled-field';
import { ConfigProvider } from '@/config/config-provider';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

function input() {
  return document.querySelector<HTMLInputElement>('[data-slot="file-upload-input"]')!;
}

function file(name = 'api.yaml', content = 'openapi: 3.0.0', type = '') {
  return new File([content], name, { type, lastModified: 123 });
}

describe('FileUpload', () => {
  it('selects, replaces, removes and reselects a file without submitting its form', async () => {
    const onValueChange = vi.fn();
    const onSubmit = vi.fn((event) => event.preventDefault());
    const screen = await render(
      <form onSubmit={onSubmit}>
        <FileUpload onValueChange={onValueChange} />
      </form>
    );
    await userEvent.upload(input(), file());
    await expect.element(screen.getByText('api.yaml')).toBeVisible();
    expect(onValueChange.mock.lastCall?.[0][0].name).toBe('api.yaml');
    expect(input().value).toBe('');
    await userEvent.upload(input(), file('replacement.json'));
    await expect.element(screen.getByText('api.yaml')).not.toBeInTheDocument();
    await screen.getByRole('button', { name: 'Remove replacement.json' }).click();
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    await expect.element(screen.getByRole('button', { name: 'Select file' })).toHaveFocus();
    await userEvent.upload(input(), file('replacement.json'));
    await expect.element(screen.getByText('replacement.json')).toBeVisible();
    expect(onValueChange).toHaveBeenCalledTimes(4);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('allows retrying the same file and preserves selection when the picker is cancelled', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<FileUpload onValueChange={onValueChange} />);
    await userEvent.upload(input(), file());
    await userEvent.upload(input(), []);
    await expect.element(screen.getByText('api.yaml')).toBeVisible();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    await userEvent.upload(input(), file());
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('leaves a controlled selection unchanged until the caller updates it', async () => {
    const onValueChange = vi.fn();
    const screen = await render(<FileUpload value={[file('saved.pem')]} onValueChange={onValueChange} />);
    await userEvent.upload(input(), file());
    await expect.element(screen.getByText('saved.pem')).toBeVisible();
    await expect.element(screen.getByText('api.yaml')).not.toBeInTheDocument();
    expect(onValueChange.mock.lastCall?.[0][0].name).toBe('api.yaml');
    await screen.rerender(<FileUpload value={[]} onValueChange={onValueChange} />);
    await expect.element(screen.getByRole('list')).not.toBeInTheDocument();
    await userEvent.upload(input(), file());
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('updates a controlled consumer on selection and removal', async () => {
    function Controlled() {
      const [files, setFiles] = useState<File[]>([]);
      return <FileUpload value={files} onValueChange={setFiles} />;
    }
    const screen = await render(<Controlled />);
    await userEvent.upload(input(), file());
    await screen.getByRole('button', { name: 'Remove api.yaml' }).click();
    await expect.element(screen.getByRole('list')).not.toBeInTheDocument();
  });

  it('checks extensions case-insensitively and retains the previous file after rejection', async () => {
    const onFileReject = vi.fn();
    const screen = await render(<FileUpload accept=" .yaml, .tar.gz " onFileReject={onFileReject} />);
    await userEvent.upload(input(), file('API.YAML'));
    await userEvent.upload(input(), file('wrong.exe'));
    await expect.element(screen.getByText('API.YAML')).toBeVisible();
    await expect.element(screen.getByRole('alert')).toMatchTextContent('wrong.exe');
    await expect.element(screen.getByRole('button', { name: 'Select file' })).toHaveAttribute('aria-invalid', 'true');
    expect(onFileReject.mock.lastCall?.[0][0]).toMatchObject({ code: 'file-invalid-type' });
    await userEvent.upload(input(), file('plugin.TAR.GZ'));
    await expect.element(screen.getByText('plugin.TAR.GZ')).toBeVisible();
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  it('accepts MIME types, wildcards and extension fallbacks for files with an empty MIME type', async () => {
    const onValueChange = vi.fn();
    const onFileReject = vi.fn();
    await render(
      <FileUpload accept="image/*, application/json, .pem" onValueChange={onValueChange} onFileReject={onFileReject} />
    );
    await userEvent.upload(input(), file('logo.png', 'png', 'image/png'));
    await userEvent.upload(input(), file('api.json', '{}', 'application/json'));
    await userEvent.upload(input(), file('ca.pem'));
    await userEvent.upload(input(), file('wrong.png', 'text', 'text/plain'));
    expect(onValueChange).toHaveBeenCalledTimes(3);
    expect(onFileReject.mock.lastCall?.[0][0].code).toBe('file-invalid-type');
  });

  it('enforces inclusive size limits and custom validation', async () => {
    const onFileReject = vi.fn();
    const onValueChange = vi.fn();
    const screen = await render(
      <FileUpload
        minSize={1}
        maxSize={4}
        validateFile={(file) => (file.name === 'invalid.pem' ? 'Invalid certificate' : null)}
        onFileReject={onFileReject}
        onValueChange={onValueChange}
      />
    );
    await userEvent.upload(input(), file('empty.pem', ''));
    expect(onFileReject.mock.lastCall?.[0][0].code).toBe('file-too-small');
    await userEvent.upload(input(), file('large.pem', '12345'));
    expect(onFileReject.mock.lastCall?.[0][0].code).toBe('file-too-large');
    await userEvent.upload(input(), file('invalid.pem', '123'));
    await expect.element(screen.getByRole('alert')).toHaveTextContent('Invalid certificate');
    expect(onFileReject.mock.lastCall?.[0][0].code).toBe('custom');
    await userEvent.upload(input(), file('min.pem', '1'));
    await userEvent.upload(input(), file('max.pem', '1234'));
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('appends multiple files and checks the total count across selections', async () => {
    const onValueChange = vi.fn();
    const onFileReject = vi.fn();
    const screen = await render(
      <FileUpload multiple maxFiles={2} onValueChange={onValueChange} onFileReject={onFileReject} />
    );
    await userEvent.upload(input(), file('one.pem'));
    await userEvent.upload(input(), [file('two.pem'), file('three.pem')]);
    expect(onValueChange.mock.lastCall?.[0].map((file: File) => file.name)).toEqual(['one.pem', 'two.pem']);
    expect(onFileReject.mock.lastCall?.[0][0].code).toBe('too-many-files');
    await screen.getByRole('button', { name: 'Remove one.pem' }).click();
    await userEvent.upload(input(), file('three.pem'));
    expect(onValueChange.mock.lastCall?.[0].map((file: File) => file.name)).toEqual(['two.pem', 'three.pem']);
  });

  it('does not count a duplicate file toward the multiple selection limit', async () => {
    const original = file('one.pem');
    const onValueChange = vi.fn();
    const onFileReject = vi.fn();
    await render(
      <FileUpload
        multiple
        maxFiles={2}
        defaultValue={[original]}
        onValueChange={onValueChange}
        onFileReject={onFileReject}
      />
    );
    const selection = new DataTransfer();
    selection.items.add(original);
    selection.items.add(file('two.pem'));
    // A native change event retains lastModified, which the upload driver's file serialization omits.
    input().files = selection.files;
    input().dispatchEvent(new Event('change', { bubbles: true }));
    await expect
      .poll(() => onValueChange.mock.lastCall?.[0].map((file: File) => file.name))
      .toEqual(['one.pem', 'two.pem']);
    expect(onFileReject).not.toHaveBeenCalled();
  });

  it('accepts the valid members of a mixed batch', async () => {
    const onValueChange = vi.fn();
    const onFileReject = vi.fn();
    const screen = await render(
      <FileUpload multiple accept=".pem" onValueChange={onValueChange} onFileReject={onFileReject} />
    );
    await userEvent.upload(input(), [file('bad.txt'), file('good.pem')]);
    await expect.element(screen.getByText('good.pem')).toBeVisible();
    expect(onValueChange.mock.lastCall?.[0]).toHaveLength(1);
    expect(onFileReject.mock.lastCall?.[0][0].file.name).toBe('bad.txt');
  });

  it.each([false, true])('blocks changes while disabled or loading (loading=%s)', async (loading) => {
    const onValueChange = vi.fn();
    const screen = await render(
      <FileUpload
        defaultValue={[file()]}
        disabled={!loading}
        loading={loading}
        progress={42}
        onValueChange={onValueChange}
      />
    );
    expect(input().disabled).toBe(true);
    const remove = screen.getByRole('button', { name: 'Remove api.yaml' });
    await expect.element(remove).toBeDisabled();
    await remove.click({ force: true });
    await userEvent.upload(input(), file('other.pem'));
    expect(onValueChange).not.toHaveBeenCalled();
    if (loading) {
      await expect.element(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
      await screen.rerender(<FileUpload loading />);
      await expect.element(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
    }
  });

  it('opens the native picker with Enter and Space and supports an external trigger ref', async () => {
    const ref = { current: null as HTMLButtonElement | null };
    await render(<FileUpload triggerProps={{ ref }} />);
    const click = vi.spyOn(input(), 'click').mockImplementation(() => {});
    ref.current!.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(click).toHaveBeenCalledTimes(2);
    click.mockRestore();
  });

  it('connects field labels, descriptions and both built-in and external errors', async () => {
    const screen = await render(
      <LabeledField label="Certificate" description="PEM format">
        <FileUpload accept=".pem" />
      </LabeledField>
    );
    const trigger = screen.getByRole('button', { name: 'Certificate Select file' });
    await expect.element(trigger).toHaveAccessibleDescription('PEM format');
    await userEvent.upload(input(), file('bad.txt'));
    await expect.element(trigger).toHaveAccessibleDescription(/bad.txt/);
    await screen.rerender(
      <LabeledField label="Certificate" description="PEM format">
        <FileUpload error="Upload failed" />
      </LabeledField>
    );
    await expect.element(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect.element(trigger).toHaveAccessibleDescription(/Upload failed/);
  });

  it('preserves field associations when the trigger has a custom id and description', async () => {
    const screen = await render(
      <>
        <p id="certificate-help">Keep the private key secure.</p>
        <LabeledField label="Certificate" description="PEM format">
          <FileUpload
            defaultValue={[file('saved.pem')]}
            accept=".pem"
            triggerProps={{ id: 'certificate-upload', 'aria-describedby': 'certificate-help' }}
          />
        </LabeledField>
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Certificate Select file' });
    await expect.element(screen.getByText('Certificate', { exact: true })).toHaveAttribute('for', 'certificate-upload');
    await expect.element(trigger).toHaveAccessibleDescription(/Keep the private key secure/);
    await expect.element(trigger).toHaveAccessibleDescription(/PEM format/);
    await expect.element(trigger).toHaveAccessibleDescription(/Selected files/);
    expect(trigger.element().getAttribute('aria-describedby')?.split(' ')).toContain(
      screen.getByRole('list', { name: 'Selected files' }).element().id
    );
    await userEvent.upload(input(), file('bad.txt'));
    await expect.element(trigger).toHaveAccessibleDescription(/bad.txt/);
    await expect.element(trigger).toHaveAccessibleDescription(/PEM format/);
    await expect.element(trigger).toHaveAccessibleDescription(/Keep the private key secure/);
  });

  it('supports custom file previews, button-only display and Chinese message overrides', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN" messages={{ fileUpload: { selectFile: '选择证书' } }}>
        <FileUpload defaultValue={[file()]} renderFile={(file) => <span>Preview: {file.name}</span>} />
      </ConfigProvider>
    );
    await expect.element(screen.getByRole('button', { name: '选择证书' })).toBeVisible();
    await expect.element(screen.getByText('Preview: api.yaml')).toBeVisible();
    await screen.getByRole('button', { name: '移除 api.yaml' }).click();
    await screen.rerender(
      <FileUpload showFileList={false} defaultValue={[file()]}>
        Upload certificate
      </FileUpload>
    );
    await expect.element(screen.getByRole('button', { name: 'Upload certificate' })).toBeVisible();
    await expect.element(screen.getByRole('list')).not.toBeInTheDocument();
  });
});
