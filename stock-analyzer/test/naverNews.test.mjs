import test from 'node:test';
import assert from 'node:assert/strict';
import { toArticles, NAVER_NEWS_MAX } from '../lib/naverNews.js';

test('네이버 뉴스: 관련도순 응답을 최신순으로, 오래된 기사는 거른다', () => {
  const now = Date.parse('2026-12-29T00:00:00Z');
  const items = [
    { title: '<b>A</b> &quot;old&quot;', description: 'x', pubDate: 'Mon, 21 Dec 2026 09:00:00 +0900' },
    { title: 'B', description: 'y', pubDate: 'Mon, 28 Dec 2026 20:00:00 +0900' },
    { title: 'C', description: 'z', pubDate: 'Mon, 28 Dec 2026 10:00:00 +0900' },
  ];
  assert.deepEqual(toArticles(items, { now }).map((x) => x.title), ['B', 'C', 'A "old"']);
  assert.deepEqual(toArticles(items, { now, maxAgeHours: 48 }).map((x) => x.title), ['B', 'C']);
  assert.equal(NAVER_NEWS_MAX, 20); // 2027-01-25부터 display 최대 20
});
