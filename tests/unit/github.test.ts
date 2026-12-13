import { describe, expect, it } from 'vitest';
import { parseSearch } from '../../src/lib/github';

describe('parseSearch', () => {
  it('uses merged_at when present, sorts newest first and keeps the total', () => {
    const out = parseSearch({
      total_count: 3,
      items: [
        { number: 1, title: 'old', html_url: 'u1', closed_at: '2026-01-02T00:00:00Z', pull_request: { merged_at: '2026-01-01T00:00:00Z' } },
        { number: 2, title: 'new', html_url: 'u2', closed_at: '2026-03-01T00:00:00Z' },
        { number: 3, title: 'mid', html_url: 'u3', closed_at: '2026-02-01T00:00:00Z', pull_request: { merged_at: '2026-02-01T00:00:00Z' } },
      ],
    });
    expect(out.total).toBe(3);
    expect(out.prs.map((p) => [p.number, p.merged])).toEqual([[2, '2026-03-01'], [3, '2026-02-01'], [1, '2026-01-01']]);
  });
});
