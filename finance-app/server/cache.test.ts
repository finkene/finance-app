import { describe, expect, it, vi } from 'vitest';
import { TtlCache } from './cache';

describe('TtlCache', () => {
  it('serves repeated requests from one upstream call until the TTL expires', async () => {
    let now = 0;
    const cache = new TtlCache(() => now);
    const load = vi.fn(async () => 'value');

    await cache.get('k', 1000, load);
    await cache.get('k', 1000, load);
    expect(load).toHaveBeenCalledTimes(1);

    now = 1001;
    await cache.get('k', 1000, load);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('shares one in-flight request between concurrent callers', async () => {
    const cache = new TtlCache();
    const load = vi.fn(async () => 'value');
    await Promise.all([cache.get('k', 1000, load), cache.get('k', 1000, load)]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('does not cache failures', async () => {
    const cache = new TtlCache();
    const load = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('ok');

    await expect(cache.get('k', 1000, load)).rejects.toThrow('boom');
    await new Promise((resolve) => setTimeout(resolve, 0));
    await expect(cache.get('k', 1000, load)).resolves.toBe('ok');
  });

  it('evicts the oldest entry beyond maxEntries', async () => {
    const cache = new TtlCache(Date.now, 2);
    const load = vi.fn(async () => 'v');
    await cache.get('a', 1000, load);
    await cache.get('b', 1000, load);
    await cache.get('c', 1000, load);
    await cache.get('a', 1000, load);
    expect(load).toHaveBeenCalledTimes(4);
  });
});
