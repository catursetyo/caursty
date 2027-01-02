import { expect, test } from 'bun:test';
import { fetchViews, parseViewCount } from './viewCounter';

test('parseViewCount preserves zero, parses numeric strings, and rejects invalid values', () => {
  expect(parseViewCount({ value: 0 })).toBe(0);
  expect(parseViewCount({ count: '42' })).toBe(42);
  expect(parseViewCount({ visits: 128 })).toBe(128);
  expect(parseViewCount({ value: -1 })).toBeNull();
  expect(parseViewCount({ value: '12.5' })).toBeNull();
  expect(parseViewCount({ value: 'abc' })).toBeNull();
  expect(parseViewCount({})).toBeNull();
  expect(parseViewCount(null)).toBeNull();
});

test('fetchViews hits on production domains, reads on local previews, and degrades safely on failure', async () => {
  const calls = [];
  const okFetch = async (url) => {
    calls.push(url);
    return { ok: true, json: async () => ({ value: 0 }) };
  };

  const prod = await fetchViews({ fetchImpl: okFetch, hostname: 'caursty.space', customUrl: '' });
  const local = await fetchViews({ fetchImpl: okFetch, hostname: 'localhost', customUrl: '' });
  expect(prod).toEqual({ count: 0, error: null });
  expect(local).toEqual({ count: 0, error: null });
  expect(calls[0]).toContain('/hit/caursty.space/home');
  expect(calls[1]).toContain('/get/caursty.space/home');

  const failing = await fetchViews({
    fetchImpl: async () => ({ ok: false, status: 503 }),
    hostname: 'localhost',
    customUrl: '',
  });
  expect(failing.count).toBeNull();
  expect(failing.error).toContain('503');
});
