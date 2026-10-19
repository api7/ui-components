import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { ConfigProvider, useLocale, useMessages } from './config-provider';

function Probe() {
  const messages = useMessages();
  return (
    <p>
      {useLocale()} {messages.numberField.increment}
    </p>
  );
}

describe('ConfigProvider', () => {
  it('defaults to en-US without a provider', async () => {
    const screen = await render(<Probe />);
    await expect.element(screen.getByText('en-US Increase')).toBeInTheDocument();
  });

  it('switches locale and applies overrides', async () => {
    const screen = await render(
      <ConfigProvider locale="zh-CN" messages={{ numberField: { increment: 'Up' } }}>
        <Probe />
      </ConfigProvider>,
    );
    await expect.element(screen.getByText('zh-CN Up')).toBeInTheDocument();
  });
});
