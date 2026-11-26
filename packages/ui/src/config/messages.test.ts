import { type Messages, type ResolvedMessages, enUS, resolveMessages, zhCN } from './messages';
import { describe, expect, expectTypeOf, it } from 'vitest';

describe('resolveMessages', () => {
  it('returns the dictionary of the locale', () => {
    expect(resolveMessages('en-US')).toEqual(enUS);
    expect(resolveMessages('zh-CN')).toEqual(zhCN);
  });

  it.each(['en-US', 'zh-CN'] as const)(
    'fills the %s breadcrumb label for an existing Messages dictionary',
    (locale) => {
      const { breadcrumb, ...existingMessages } = enUS;
      const messages: Messages = existingMessages;
      const resolved = resolveMessages(locale, messages);
      expect(resolved.breadcrumb.label).toBe(locale === 'en-US' ? breadcrumb.label : zhCN.breadcrumb.label);
      expect(resolved.button).toEqual(messages.button);
    }
  );

  it('applies partial overrides on top of the locale dictionary', () => {
    const messages = resolveMessages('zh-CN', { numberField: { increment: 'Plus one' } });
    expect(messages.numberField.increment).toBe('Plus one');
    expect(messages.numberField.decrement).toBe(zhCN.numberField.decrement);
    expect(messages.button).toEqual(zhCN.button);
  });

  it.each(['en-US', 'zh-CN'] as const)('fills the %s toast region label for existing dictionaries', (locale) => {
    const messages: Messages = { ...enUS, toast: { close: 'Dismiss' } };
    expect(resolveMessages(locale, messages).toast).toEqual({
      close: 'Dismiss',
      notifications: locale === 'en-US' ? 'Notifications' : '通知',
    });
    expect(resolveMessages(locale, { toast: { notifications: undefined } }).toast.notifications).toBe(
      locale === 'en-US' ? 'Notifications' : '通知'
    );
  });

  it.each(['en-US', 'zh-CN'] as const)('fills new combobox messages for existing %s dictionaries', (locale) => {
    const { loading, error, retry, loadMore, ...existingCombobox } = enUS.combobox;
    const messages: Messages = { ...enUS, combobox: existingCombobox };
    const resolved = resolveMessages(locale, messages);
    expectTypeOf<typeof existingCombobox>().not.toExtend<ResolvedMessages['combobox']>();
    expectTypeOf<typeof resolved.combobox>().toEqualTypeOf<ResolvedMessages['combobox']>();
    const defaults = locale === 'en-US' ? { loading, error, retry, loadMore } : zhCN.combobox;
    expect(resolved.combobox).toEqual({ ...defaults, ...existingCombobox });
    expect(resolveMessages(locale, { combobox: { retry: 'Try again' } }).combobox).toEqual({
      ...(locale === 'en-US' ? enUS.combobox : zhCN.combobox),
      retry: 'Try again',
    });
  });

  it.each(['en-US', 'zh-CN'] as const)(
    'fills the %s file upload messages for an existing Messages dictionary',
    (locale) => {
      const { fileUpload, ...existingMessages } = enUS;
      const messages: Messages = existingMessages;
      const resolved = resolveMessages(locale, messages);
      expect(resolved.fileUpload).toEqual(locale === 'en-US' ? fileUpload : zhCN.fileUpload);
      expect(resolved.button).toEqual(messages.button);
    }
  );

  it('keeps both dictionaries structurally identical', () => {
    const shape = (m: object) => Object.entries(m).map(([k, v]) => [k, Object.keys(v as object).sort()]);
    expect(shape(zhCN)).toEqual(shape(enUS));
  });

  it('freezes the resolved dictionary so mutation is a runtime no-op', () => {
    expect(Object.isFrozen(resolveMessages('en-US').button)).toBe(true);
  });

  it('skips an undefined override leaf and keeps the dictionary value', () => {
    const messages = resolveMessages('en-US', { button: { loading: undefined } });
    expect(messages.button.loading).toBe(enUS.button.loading);
  });

  it('returns a new object when applying overrides, not the shared dictionary', () => {
    const messages = resolveMessages('zh-CN', { numberField: { increment: 'Plus one' } });
    expect(messages).not.toBe(zhCN);
    expect(messages.numberField).not.toBe(zhCN.numberField);
  });

  it('formats the zh-CN pagination range with the interpolated args', () => {
    expect(zhCN.pagination.range({ from: '1', to: '10', total: '100' })).toBe('1-10，共 100 条');
  });

  it('overrides an interpolated message function while keeping the rest of the section', () => {
    const messages = resolveMessages('en-US', { pagination: { range: () => 'x' } });
    expect(messages.pagination.range({ from: '1', to: '10', total: '100' })).toBe('x');
    expect(messages.pagination.results).toBe(enUS.pagination.results);
    expect(messages.pagination.pageSize).toBe(enUS.pagination.pageSize);
  });
});
