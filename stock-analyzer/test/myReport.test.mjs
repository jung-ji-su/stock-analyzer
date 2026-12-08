import test from 'node:test';
import assert from 'node:assert/strict';
import { stockDigest, highlights } from '../lib/myReport.js';

const bars = (n, step) => {
  let p = 10000;
  const d0 = Date.parse('2025-01-02T00:00:00Z');
  return Array.from({ length: n }, (_, i) => {
    p *= 1 + step + (i % 2 ? 0.004 : -0.004);
    return { time: new Date(d0 + i * 864e5).toISOString().slice(0, 10), high: p * 1.01, low: p * 0.99, close: p, volume: 100000 };
  });
};

test('stockDigest: 등락·매수 점수·수익자 비율', () => {
  const b = bars(300, 0.002);
  const d = stockDigest({ bars: b, shares: 5e6, now: Date.parse('2030-01-01') });
  assert.equal(d.date, b.at(-1).time);
  assert.ok(d.score >= 0 && d.score <= 100);
  assert.ok(typeof d.grade === 'string');
  assert.ok(d.prevScore != null);
  assert.ok(d.profit > 50); // 꾸준히 오른 종목은 대부분 수익
  assert.equal(stockDigest({ bars: b.slice(0, 1) }), null);
});

test('highlights: 강력매수 진입·큰 등락·절반 넘김·일정을 중요한 순으로', () => {
  const list = highlights([
    { symbol: 'A', name: '가', score: 87, prevScore: 80, grade: '강력매수', prevGrade: '매수고려', change: -4.2, driver: { label: '외국인' }, profit: 48, prevProfit: 55 },
    { symbol: 'B', name: '나', score: 50, prevScore: 50, grade: '관망', prevGrade: '관망', change: 0.5, profit: 60, prevProfit: 61 },
  ], { B: { earnings: '2026-12-10', exDividend: '2026-12-30' } }, '2026-12-08');
  assert.deepEqual(list.map((x) => [x.symbol, x.rank]), [['A', 1], ['A', 2], ['A', 4], ['B', 5]]);
  assert.match(list[1].text, /외국인 매도/);
  assert.match(list[3].text, /2일 뒤 실적/);
});
