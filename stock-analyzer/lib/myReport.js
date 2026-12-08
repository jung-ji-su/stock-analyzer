// 내 종목 아침 리포트 (순수 함수). 관심·보유 종목마다 이미 있는 계산을 모아 "어제 무슨 일이 있었나"를 요약한다.
//   등락: 일봉 마지막 두 종가
//   매수 점수: 분석 엔진(뉴스 없이, 최근 1년 일봉) — 스캐너·AI 트레이더와 같은 점수, 하루 전 일봉으로 한 번 더 돌려 변화를 본다
//   수익자 비율: lib/holderProfit.js — 마지막 날과 5거래일 전
//   수급 원인(국내): lib/supplyDrivers.js 1일
import { runAnalysis } from './analysisEngine.js';
import { buyScore, scoreGrade, BUY_THRESHOLD } from './engineScore.js';
import { buildCostModel } from './holderProfit.js';
import { analyzeDrivers, FACTORS } from './supplyDrivers.js';

const ENGINE_BARS = 260; // AI 트레이더·스캐너와 같은 약 1년
const r1 = (v) => Math.round(v * 10) / 10;
const LABEL = Object.fromEntries(FACTORS.map((f) => [f.key, f.label]));

function scoreOf(bars, now) {
  if (bars.length < 60) return null;
  try {
    const s = buyScore(runAnalysis({ chartData: bars.slice(-ENGINE_BARS), newsData: [], stockName: '', now }));
    return { score: s, grade: scoreGrade(s) };
  } catch { return null; }
}

/**
 * 종목 하나 요약.
 * bars: 일봉 [{ time, high, low, close, volume }] (오래된 → 최신), shares: 주식 수
 * supply: 국내만 { investor, program, short } 토스 응답 records (없으면 생략)
 */
export function stockDigest({ bars, shares, supply = null, now = Date.now() }) {
  const b = (bars || []).filter((x) => x?.close > 0);
  if (b.length < 2) return null;
  const last = b.at(-1), prev = b.at(-2);
  const out = { date: last.time, close: last.close, change: r1((last.close / prev.close - 1) * 100) };

  const today = scoreOf(b, now), yday = scoreOf(b.slice(0, -1), now);
  if (today) Object.assign(out, today, { prevScore: yday?.score ?? null, prevGrade: yday?.grade ?? null });

  const m = buildCostModel(b, shares, { keep: 6 });
  if (m) {
    out.profit = m.days.at(-1).profit;
    out.prevProfit = m.days.length > 5 ? m.days.at(-6).profit : null;
    out.avgCost = m.days.at(-1).avgCost;
  }

  if (supply) {
    const d = analyzeDrivers({ bars: b, ...supply, days: 1 });
    if (d?.top?.length) out.driver = { key: d.top[0], label: LABEL[d.top[0]], weight: d.weights[d.top[0]], dir: d.dir, date: d.to };
  }
  return out;
}

/**
 * 눈여겨볼 것 목록. digests: [{ symbol, name, ...stockDigest }], events: { symbol: { earnings, exDividend } }
 * today: 'YYYY-MM-DD' (한국 날짜). 중요한 순으로 정렬해 돌려준다.
 */
export function highlights(digests, events = {}, today) {
  const out = [];
  const inDays = (d, n) => {
    if (!d || !today) return null;
    const diff = Math.round((Date.parse(d) - Date.parse(today)) / 864e5);
    return diff >= 0 && diff <= n ? diff : null;
  };
  for (const x of digests) {
    if (!x) continue;
    const who = { symbol: x.symbol, name: x.name };
    if (x.score != null && x.prevScore != null && x.score >= BUY_THRESHOLD && x.prevScore < BUY_THRESHOLD)
      out.push({ ...who, rank: 1, icon: '🚀', text: `매수 점수 ${x.score}점 — 강력매수 구간에 새로 들어왔어요` });
    else if (x.grade && x.prevGrade && x.grade !== x.prevGrade)
      out.push({ ...who, rank: 3, icon: x.score > x.prevScore ? '⬆️' : '⬇️', text: `등급 ${x.prevGrade} → ${x.grade} (${x.prevScore} → ${x.score}점)` });
    if (Math.abs(x.change) >= 3) {
      const why = x.driver ? ` · ${x.driver.label} ${x.change > 0 ? '매수' : '매도'} 영향이 가장 컸어요` : '';
      out.push({ ...who, rank: 2, icon: x.change > 0 ? '📈' : '📉', text: `${x.change > 0 ? '+' : ''}${x.change}% 크게 움직였어요${why}` });
    }
    if (x.profit != null && x.prevProfit != null && (x.profit - 50) * (x.prevProfit - 50) < 0)
      out.push({ ...who, rank: 4, icon: x.profit > 50 ? '😊' : '😟', text: `수익 중인 보유자가 ${x.prevProfit}% → ${x.profit}% (절반 ${x.profit > 50 ? '넘음' : '아래로'})` });
    const ev = events[x.symbol];
    const e = inDays(ev?.earnings, 7), dv = inDays(ev?.exDividend, 7);
    if (e != null) out.push({ ...who, rank: 5, icon: '📢', text: `${e === 0 ? '오늘' : `${e}일 뒤`} 실적 발표${ev.earningsEstimate ? '(예정)' : ''}` });
    if (dv != null) out.push({ ...who, rank: 5, icon: '💰', text: `${dv === 0 ? '오늘' : `${dv}일 뒤`} 배당락` });
  }
  return out.sort((a, b) => a.rank - b.rank);
}
