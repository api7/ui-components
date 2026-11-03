import { Button, ConfigProvider, FileUpload, LabeledField, Textarea } from '@api7/ui-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';

const meta = {
  title: 'FileUpload',
  component: FileUpload,
  args: { accept: '.json,.yaml,.yml', maxSize: 1024 * 1024 },
  render: (args) => (
    <div className="w-80 max-w-full">
      <FileUpload {...args} />
    </div>
  ),
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, new File(['openapi: 3.0.0'], 'api.yaml'));
    await expect(canvas.getByText('api.yaml')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove api.yaml' }));
    await expect(canvas.queryByRole('list')).not.toBeInTheDocument();
  },
};

export const MultipleFiles: Story = {
  args: {
    multiple: true,
    maxFiles: 3,
    defaultValue: [new File(['{}'], 'api.json'), new File(['openapi: 3.0.0'], 'api.yaml')],
  },
};

export const Validation: Story = {
  args: {
    accept: '.pem',
    minSize: 1,
    maxSize: 1024,
    validateFile: (file) => (file.name.includes('expired') ? 'The certificate has expired.' : null),
  },
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(input, new File([], 'empty.pem'));
    await expect(within(canvasElement).getByRole('alert')).toHaveTextContent('at least 1 byte.');
  },
};

export const Loading: Story = {
  render: () => (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <FileUpload loading progress={65} defaultValue={[new File(['{}'], 'api.json')]} />
      <FileUpload loading defaultValue={[new File(['certificate'], 'ca.pem')]} />
      <FileUpload disabled defaultValue={[new File(['plugin'], 'plugin.tar.gz')]} />
    </div>
  ),
};

export const Controlled: Story = {
  render: function ControlledExample(args) {
    const [files, setFiles] = useState<File[]>([]);
    return (
      <div className="flex w-80 max-w-full flex-col gap-3">
        <LabeledField label="OpenAPI file" description="Select a JSON or YAML file.">
          <FileUpload {...args} value={files} onValueChange={setFiles}>
            Choose OpenAPI file
          </FileUpload>
        </LabeledField>
        <Button variant="secondary" onClick={() => setFiles([])}>
          Reset selection
        </Button>
      </div>
    );
  },
};

function ImagePreview({ file }: { file: File }) {
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    if (imageRef.current) imageRef.current.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  return (
    <>
      <img ref={imageRef} alt={file.name} className="size-12 shrink-0 object-contain" />
      <span className="min-w-0 break-all">{file.name}</span>
    </>
  );
}

export const Logo: Story = {
  args: {
    accept: 'image/png,image/jpeg,image/webp',
    maxSize: 2 * 1024 * 1024,
    renderFile: (file) => <ImagePreview file={file} />,
  },
  render: (args) => (
    <LabeledField label="Logo" description="PNG, JPEG or WebP, up to 2 MiB." className="w-80 max-w-full">
      <FileUpload {...args}>Choose logo</FileUpload>
    </LabeledField>
  ),
};

export const Certificate: Story = {
  render: function CertificateExample() {
    const [files, setFiles] = useState<File[]>([]);
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string>();
    return (
      <div className="flex w-96 max-w-full flex-col gap-2">
        <LabeledField label="Certificate">
          <Textarea value={content} onValueChange={setContent} />
        </LabeledField>
        <FileUpload
          accept=".pem,.crt"
          value={files}
          loading={loading}
          error={error}
          showFileList={false}
          onValueChange={async (next) => {
            setFiles(next);
            setError(undefined);
            const file = next[0];
            if (!file) return;
            setLoading(true);
            try {
              setContent(await file.text());
            } catch {
              setError('Could not read the certificate. Select it again to retry.');
            } finally {
              setLoading(false);
            }
          }}
        >
          Import certificate
        </FileUpload>
      </div>
    );
  },
};

export const Chinese: Story = {
  render: () => (
    <ConfigProvider locale="zh-CN">
      <div className="w-80 max-w-full">
        <FileUpload
          accept=".pem"
          defaultValue={[new File(['certificate'], 'ca.pem')]}
          error="证书已过期，请重新选择。"
        />
      </div>
    </ConfigProvider>
  ),
};

export const LongFileName: Story = {
  args: {
    defaultValue: [new File(['{}'], 'production-gateway-service-openapi-specification-with-a-very-long-filename.json')],
  },
};
