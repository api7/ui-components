import { Avatar } from './avatar';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

const VALID_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const BROKEN_PNG = 'data:image/png;base64,AAAA';

const avatar = (container: Element) => container.querySelector('[data-slot="avatar"]') as HTMLElement;
const image = (container: Element) => container.querySelector('img') as HTMLImageElement | null;
const initial = (container: Element) => container.querySelector('[data-slot="avatar-initial"]');

describe('Avatar', () => {
  it('shows the picture, as decoration by default, with fixed dimensions and lazy decoding', async () => {
    const screen = await render(<Avatar src={VALID_PNG} name="Ada Lovelace" />);
    const img = image(screen.container)!;
    expect(img.getAttribute('src')).toBe(VALID_PNG);
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('width')).toBe('28');
    expect(img.getAttribute('height')).toBe('28');
    expect(initial(screen.container)).toBeNull();
  });

  it('describes the picture when told how', async () => {
    const screen = await render(<Avatar src={VALID_PNG} name="Ada" alt="Ada's picture" />);
    expect(image(screen.container)!.getAttribute('alt')).toBe("Ada's picture");
  });

  it.each([
    ['Ada Lovelace', 'A'],
    ['  grace', 'G'],
    ['山田太郎', '山'],
    ['🚀 Rocket', '🚀'],
    ['', '?'],
    ['   ', '?'],
  ])('shows the initial of %j as %j when there is no picture', async (name, expected) => {
    const screen = await render(<Avatar name={name} />);
    expect(initial(screen.container)?.textContent).toBe(expected);
    expect(image(screen.container)).toBeNull();
  });

  it.each([undefined, null, ''])('treats the picture %j as missing', async (src) => {
    const screen = await render(<Avatar src={src} name="Ada" />);
    expect(image(screen.container)).toBeNull();
    expect(initial(screen.container)?.textContent).toBe('A');
  });

  it('hides the initial from assistive technology', async () => {
    const screen = await render(<Avatar name="Ada" />);
    expect(initial(screen.container)?.getAttribute('aria-hidden')).toBe('true');
  });

  it('falls back to the initial when the picture cannot be loaded', async () => {
    const screen = await render(<Avatar src={BROKEN_PNG} name="Ada" />);
    await expect.poll(() => initial(screen.container)?.textContent).toBe('A');
    expect(image(screen.container)).toBeNull();
  });

  it('tries again when the picture address changes after a failure', async () => {
    const screen = await render(<Avatar src={BROKEN_PNG} name="Ada" />);
    await expect.poll(() => initial(screen.container)).not.toBeNull();

    await screen.rerender(<Avatar src={VALID_PNG} name="Ada" />);

    expect(image(screen.container)?.getAttribute('src')).toBe(VALID_PNG);
    expect(initial(screen.container)).toBeNull();
  });

  it('gives the same name the same colour, and different names different ones', async () => {
    const colour = async (name: string) => {
      const screen = await render(<Avatar name={name} />);
      return avatar(screen.container).style.backgroundColor;
    };
    expect(await colour('Ada')).toBe(await colour('Ada'));
    expect(await colour('Ada')).toBe(await colour('  ada '));
    const colours = new Set([
      await colour('Ada'),
      await colour('Grace'),
      await colour('Linus'),
      await colour('Margaret'),
    ]);
    expect(colours.size).toBeGreaterThan(1);
  });

  it.each([
    ['sm', 'asu:size-6', '24'],
    ['md', 'asu:size-7', '28'],
    ['lg', 'asu:size-10', '40'],
    ['xl', 'asu:size-24', '96'],
  ] as const)('sizes %s as %s', async (size, className, px) => {
    const screen = await render(<Avatar src={VALID_PNG} name="Ada" size={size} />);
    expect(avatar(screen.container).className).toContain(className);
    expect(image(screen.container)!.getAttribute('width')).toBe(px);
  });

  it('merges extra classes and passes other props on', async () => {
    const screen = await render(<Avatar name="Ada" className="custom" data-testid="who" />);
    expect(avatar(screen.container).className).toContain('custom');
    expect(avatar(screen.container).getAttribute('data-testid')).toBe('who');
  });
});
