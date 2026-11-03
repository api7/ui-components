import {
  describeRelativeDateRange,
  normalizeRelativeTime,
  parseRelativeTime,
  resolveRelativeDateRange,
} from './relative-date-range';
import { zhCN } from '@/config/messages';
import { describe, expect, it } from 'vitest';

const NOW = 1_800_000_000;
const MAX = 30 * 86_400;

describe('parseRelativeTime', () => {
  it('reads now, with or without an offset', () => {
    expect(parseRelativeTime('now')).toEqual({ kind: 'now', offsetSeconds: 0 });
    expect(parseRelativeTime('now-5m')).toEqual({ kind: 'now', offsetSeconds: 300 });
    expect(parseRelativeTime('now-2h')).toEqual({ kind: 'now', offsetSeconds: 7200 });
    expect(parseRelativeTime('now-3d')).toEqual({ kind: 'now', offsetSeconds: 259_200 });
    expect(parseRelativeTime('now-1w')).toEqual({ kind: 'now', offsetSeconds: 604_800 });
  });

  it('allows spaces and capitals around the offset', () => {
    expect(parseRelativeTime('  NOW - 15m ')).toEqual({ kind: 'now', offsetSeconds: 900 });
  });

  it('reads a date with an offset from UTC as that moment', () => {
    expect(parseRelativeTime('2026-10-01T00:00:00Z')).toEqual({
      kind: 'absolute',
      seconds: Date.UTC(2026, 9, 1) / 1000,
    });
    expect(parseRelativeTime('2026-10-01T08:00:00+08:00')).toEqual({
      kind: 'absolute',
      seconds: Date.UTC(2026, 9, 1) / 1000,
    });
  });

  it('reads a date and a clock without a zone in the zone of the browser', () => {
    expect(parseRelativeTime('2026-10-01 08:30')).toEqual({
      kind: 'absolute',
      seconds: new Date(2026, 9, 1, 8, 30).getTime() / 1000,
    });
    expect(parseRelativeTime('2026-10-01 08:30:15')).toEqual({
      kind: 'absolute',
      seconds: new Date(2026, 9, 1, 8, 30, 15).getTime() / 1000,
    });
    expect(parseRelativeTime('2026-10-01')).toEqual({
      kind: 'absolute',
      seconds: new Date(2026, 9, 1).getTime() / 1000,
    });
  });

  it('reads the largest offsets from UTC a zone can have, and others in between', () => {
    const utc = Date.UTC(2026, 9, 1, 8) / 1000;
    expect(parseRelativeTime('2026-10-01T08:00:00+23:59')).toEqual({
      kind: 'absolute',
      seconds: utc - (23 * 60 + 59) * 60,
    });
    expect(parseRelativeTime('2026-10-01T08:00:00-23:59')).toEqual({
      kind: 'absolute',
      seconds: utc + (23 * 60 + 59) * 60,
    });
    expect(parseRelativeTime('2026-10-01T08:00:00+05:30')).toEqual({
      kind: 'absolute',
      seconds: utc - (5 * 60 + 30) * 60,
    });
  });

  it.each([
    '',
    'later',
    'now-',
    'now-5',
    'now-5x',
    'now-0m',
    'now-1.5h',
    'now+5m',
    'now-5m-1h',
    '2026-13-01',
    '2026-02-30',
    '2026-10-01 25:00',
    '5m',
    '0026-10-30 12:00',
    '0026-10-30T12:00:00Z',
    '1969-12-31 23:00',
    '2026-10-01T08:00:00+99:99',
    '2026-10-01T08:00:00+24:00',
    '2026-10-01T08:00:00-08:60',
  ])('refuses %j and says what is understood', (text) => {
    const read = parseRelativeTime(text);
    expect('error' in read && read.error).toContain('now-5m');
  });
});

describe('normalizeRelativeTime', () => {
  it('writes an offset in the largest unit that holds it exactly', () => {
    expect(normalizeRelativeTime('now-60m')).toBe('now-1h');
    expect(normalizeRelativeTime('now-90m')).toBe('now-90m');
    expect(normalizeRelativeTime('now-24h')).toBe('now-1d');
    expect(normalizeRelativeTime('now-14d')).toBe('now-2w');
    expect(normalizeRelativeTime('now - 5M')).toBe('now-5m');
    expect(normalizeRelativeTime('NOW')).toBe('now');
  });

  it('writes a moment as UTC so a link means the same moment everywhere', () => {
    expect(normalizeRelativeTime('2026-10-01T08:00:00+08:00')).toBe('2026-10-01T00:00:00Z');
    expect(normalizeRelativeTime('2026-10-01 08:30')).toBe(
      new Date(2026, 9, 1, 8, 30).toISOString().replace('.000Z', 'Z')
    );
  });

  it('gives the error of a text that cannot be read', () => {
    expect(normalizeRelativeTime('soon')).toEqual({ error: expect.stringContaining('now-5m') });
  });
});

describe('resolveRelativeDateRange', () => {
  it('puts the moment of the request in place of now, so every request moves the range', () => {
    expect(resolveRelativeDateRange({ from: 'now-5m', to: 'now' }, NOW, MAX)).toEqual({ start: NOW - 300, end: NOW });
    expect(resolveRelativeDateRange({ from: 'now-5m', to: 'now' }, NOW + 60, MAX)).toEqual({
      start: NOW + 60 - 300,
      end: NOW + 60,
    });
  });

  it('reads a range that ends before now', () => {
    expect(resolveRelativeDateRange({ from: 'now-2h', to: 'now-1h' }, NOW, MAX)).toEqual({
      start: NOW - 7200,
      end: NOW - 3600,
    });
  });

  it('lets one end be a moment and the other be now', () => {
    expect(
      resolveRelativeDateRange({ from: '2026-10-01T00:00:00Z', to: 'now' }, Date.UTC(2026, 9, 2) / 1000, MAX)
    ).toEqual({ start: Date.UTC(2026, 9, 1) / 1000, end: Date.UTC(2026, 9, 2) / 1000 });
  });

  it('refuses a range that ends before it begins, or at it', () => {
    expect(resolveRelativeDateRange({ from: 'now', to: 'now-5m' }, NOW, MAX)).toEqual({
      error: 'The range must end after it begins.',
    });
    expect(resolveRelativeDateRange({ from: 'now-5m', to: 'now-5m' }, NOW, MAX)).toEqual({
      error: 'The range must end after it begins.',
    });
  });

  it('refuses a range longer than the longest, even when it only became so because time passed', () => {
    expect(resolveRelativeDateRange({ from: 'now-31d', to: 'now' }, NOW, MAX)).toEqual({
      error: 'The range cannot be longer than 30 days.',
    });
    const from = new Date((NOW - 29 * 86_400) * 1000).toISOString().replace('.000Z', 'Z');
    expect('start' in resolveRelativeDateRange({ from, to: 'now' }, NOW, MAX)).toBe(true);
    expect(resolveRelativeDateRange({ from, to: 'now' }, NOW + 2 * 86_400, MAX)).toEqual({
      error: 'The range cannot be longer than 30 days.',
    });
  });

  it('refuses a range that ends in the future', () => {
    const to = new Date((NOW + 3600) * 1000).toISOString().replace('.000Z', 'Z');
    expect(resolveRelativeDateRange({ from: 'now-1h', to }, NOW, MAX)).toEqual({
      error: 'The range cannot end in the future.',
    });
  });

  it('says which end cannot be read', () => {
    expect(resolveRelativeDateRange({ from: 'soon', to: 'now' }, NOW, MAX)).toEqual({
      error: expect.stringContaining('From: '),
    });
    expect(resolveRelativeDateRange({ from: 'now-1h', to: 'later' }, NOW, MAX)).toEqual({
      error: expect.stringContaining('To: '),
    });
  });
});

describe('describeRelativeDateRange', () => {
  const local = (seconds: number) => `local:${seconds}`;
  it('says last for a range that ends now', () => {
    expect(describeRelativeDateRange({ from: 'now-5m', to: 'now' }, local)).toBe('Last 5 minutes');
    expect(describeRelativeDateRange({ from: 'now-1h', to: 'now' }, local)).toBe('Last 1 hour');
    expect(describeRelativeDateRange({ from: 'now-2d', to: 'now' }, local)).toBe('Last 2 days');
    expect(describeRelativeDateRange({ from: 'now-1w', to: 'now' }, local)).toBe('Last 1 week');
  });

  it('writes any other range as its two ends, a moment in the zone of the reader', () => {
    expect(describeRelativeDateRange({ from: 'now-2h', to: 'now-1h' }, local)).toBe('now-2h ~ now-1h');
    expect(describeRelativeDateRange({ from: '2026-10-01T00:00:00Z', to: 'now' }, local)).toBe(
      `local:${Date.UTC(2026, 9, 1) / 1000} ~ now`
    );
  });
});

describe('in zh-CN', () => {
  const messages = zhCN.relativeDateRangePicker;
  it('says what is understood, which end failed, and why a range is refused', () => {
    expect(parseRelativeTime('soon', messages)).toEqual({ error: messages.understood });
    expect(resolveRelativeDateRange({ from: 'soon', to: 'now' }, NOW, MAX, messages)).toEqual({
      error: `开始：${messages.understood}`,
    });
    expect(resolveRelativeDateRange({ from: 'now', to: 'now-5m' }, NOW, MAX, messages)).toEqual({
      error: '结束时间必须晚于开始时间。',
    });
    expect(resolveRelativeDateRange({ from: 'now-31d', to: 'now' }, NOW, MAX, messages)).toEqual({
      error: '时间范围不能超过 30 天。',
    });
  });

  it('describes a range that ends now', () => {
    expect(describeRelativeDateRange({ from: 'now-5m', to: 'now' }, (seconds) => String(seconds), messages)).toBe(
      '最近 5 分钟'
    );
    expect(describeRelativeDateRange({ from: 'now-1w', to: 'now' }, (seconds) => String(seconds), messages)).toBe(
      '最近 1 周'
    );
  });
});
