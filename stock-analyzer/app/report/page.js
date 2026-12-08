'use client';

// 내 종목 리포트: 관심종목·모의투자 보유 종목만 모아 "어제(최근 거래일) 무슨 일이 있었나"를 한 장으로.
// 계산은 이미 있는 순수 함수들(lib/myReport.js)을 브라우저에서 돌리고, 같은 날 다시 열면 세션에 남긴 결과를 쓴다.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '@/lib/AuthContext';
import { db } from '@/lib/db';
import { loadWishlist } from '@/lib/wishlist';
import { fetchInvestorTrading, fetchSupplyTrend, isUsStock } from '@/lib/toss';
import { stockDigest, highlights } from '@/lib/myReport';
import { kstDay } from '@/lib/evalUtils';
import { Page, PageHeader, LoginNeeded, Skel, CARD, H2, MUTED, UP, DOWN, signColor } from '@/components/ui';

const MAX = 20;        // 종목 수 상한 (종목마다 일봉 5년 + 국내는 토스 수급 3번을 부른다)
const PARALLEL = 3;    // 동시에 불러올 종목 수
const GRADE_COLOR = { 강력매수: '#dc2626', 매수고려: '#f97316', 관망: '#64748b', 약세: '#3b82f6', '강한 약세': '#1d4ed8' };

async function loadOne({ symbol, name }) {
  const kr = !isUsStock({ symbol });
  const recs = (p) => p.then((r) => r?.records || []).catch(() => []);
  const [hp, investor, program, short] = await Promise.all([
    fetch(`/api/holder-profit?symbol=${encodeURIComponent(symbol)}`).then((r) => r.json()).catch(() => ({})),
    kr ? recs(fetchInvestorTrading(symbol, 25)) : [],
    kr ? recs(fetchSupplyTrend(symbol, 'program-trades', 25)) : [],
    kr ? recs(fetchSupplyTrend(symbol, 'short-selling', 25)) : [],
  ]);
  if (!hp.bars) return { symbol, name, error: hp.error || '불러오지 못했어요' };
  const d = stockDigest({ bars: hp.bars, shares: hp.shares, supply: kr && investor.length ? { investor, program, short } : null });
  return d ? { symbol, name: name || hp.name, us: !kr, ...d } : { symbol, name, error: '거래 기록이 부족해요' };
}

export default function ReportPage() {
  const { user } = useAuth();
  const router = useRouter();
  if (!user) return (
    <Page>
      <PageHeader title="📋 내 종목 리포트" />
      <LoginNeeded sub="관심종목과 모의투자 보유 종목으로 만드는 화면이라 로그인해야 볼 수 있어요." onLogin={() => router.push('/login')} />
    </Page>
  );
  return <Report user={user} />;
}

function Report({ user }) {
  const router = useRouter();
  const [list, setList] = useState(null);     // [{ symbol, name, from }]
  const [rows, setRows] = useState({});       // symbol → digest
  const [events, setEvents] = useState({});
  const [today] = useState(() => kstDay(Date.now())); // 화면을 연 날 기준

  // 종목 목록: 보유 종목 먼저, 그다음 관심종목 (중복 제거)
  useEffect(() => {
    (async () => {
      const [wish, held] = await Promise.all([
        loadWishlist(user.uid).catch(() => []),
        getDocs(query(collection(db, 'holdings'), where('userId', '==', user.uid))).then((s) => s.docs.map((d) => d.data())).catch(() => []),
      ]);
      const seen = new Set(), out = [];
      for (const [arr, from] of [[held, '보유'], [wish, '관심']]) for (const x of arr) {
        if (!x?.symbol || seen.has(x.symbol) || out.length >= MAX) continue;
        seen.add(x.symbol); out.push({ symbol: x.symbol, name: x.name || x.symbol, from });
      }
      setList(out);
    })();
  }, [user.uid]);

  // 종목별 계산 (같은 날 같은 목록이면 세션 캐시)
  useEffect(() => {
    if (!list?.length) return;
    let off = false;
    const key = `report:${today}:${list.map((x) => x.symbol).join(',')}`;
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (hit) { Promise.resolve().then(() => { if (!off) { setRows(hit.rows); setEvents(hit.events); } }); return () => { off = true; }; }
    } catch { /* 캐시 없음 */ }
    (async () => {
      const got = {};
      const ev = await fetch(`/api/calendar-events?symbols=${list.map((x) => x.symbol).join(',')}`).then((r) => r.json()).then((d) => d.events || {}).catch(() => ({}));
      if (!off) setEvents(ev);
      const queue = [...list];
      await Promise.all(Array.from({ length: PARALLEL }, async () => {
        while (queue.length && !off) {
          const x = queue.shift();
          got[x.symbol] = await loadOne(x).catch(() => ({ symbol: x.symbol, name: x.name, error: '불러오지 못했어요' }));
          if (!off) setRows({ ...got });
        }
      }));
      if (!off) try { sessionStorage.setItem(key, JSON.stringify({ rows: got, events: ev })); } catch { /* 저장 공간 부족 */ }
    })();
    return () => { off = true; };
  }, [list, today]);

  const done = list ? list.filter((x) => rows[x.symbol]).length : 0;
  const digests = list ? list.map((x) => rows[x.symbol] && !rows[x.symbol].error ? { ...rows[x.symbol], name: x.name } : null) : [];
  const ok = digests.filter(Boolean);
  const hl = highlights(ok, events, today);
  const up = ok.filter((x) => x.change > 0).length, down = ok.filter((x) => x.change < 0).length;
  const go = (x) => router.push(`/?stock=${x.symbol}&name=${encodeURIComponent(x.name)}`);

  return (
    <Page>
      <PageHeader title="📋 내 종목 리포트" sub={`${today} · 보유·관심 종목의 최근 거래일 정리`} />

      {list && list.length === 0 && (
        <div style={{ ...CARD, textAlign: 'center', padding: 28 }}>
          <div style={{ fontSize: 40 }}>⭐</div>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '8px 0 4px' }}>아직 관심종목이나 보유 종목이 없어요</p>
          <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>홈에서 종목에 ☆를 누르면 여기서 매일 정리해 드려요</p>
        </div>
      )}

      {(!list || (list.length > 0 && done < list.length)) && (
        <div style={{ ...CARD, padding: '12px 14px' }}>
          <p style={{ fontSize: 12, color: MUTED, margin: '0 0 8px' }}>{list ? `종목을 살펴보는 중… ${done}/${list.length}` : '종목 목록을 불러오는 중…'}</p>
          <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${list?.length ? (done / list.length) * 100 : 5}%`, background: '#2563eb', transition: 'width 0.3s' }} />
          </div>
        </div>
      )}

      {ok.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          <Stat label="오른 종목" value={up} color={UP} />
          <Stat label="내린 종목" value={down} color={DOWN} />
          <Stat label="눈여겨볼 것" value={hl.length} color="#0f172a" />
        </div>
      )}

      {hl.length > 0 && (
        <div style={CARD}>
          <p style={{ ...H2, marginBottom: 8 }}>눈여겨볼 것</p>
          {hl.map((h, i) => (
            <button key={i} onClick={() => go(h)} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%', textAlign: 'left', padding: '9px 0', background: 'none', border: 'none', borderTop: i ? '1px solid #f1f5f9' : 'none', cursor: 'pointer' }}>
              <span style={{ fontSize: 18, lineHeight: 1.2 }}>{h.icon}</span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{h.name}</span>
                <span style={{ display: 'block', fontSize: 12, color: '#475569', lineHeight: 1.5 }}>{h.text}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {ok.length > 0 && done === list.length && hl.length === 0 && (
        <div style={{ ...CARD, padding: '14px 16px' }}><p style={{ margin: 0, fontSize: 13, color: '#475569' }}>😌 크게 눈여겨볼 변화는 없어요. 등락 ±3%, 매수 등급 변화, 수익자 50% 돌파, 7일 안 실적·배당락을 살펴봤어요.</p></div>
      )}

      {list && list.length > 0 && (
        <div style={{ ...CARD, padding: '10px 14px' }}>
          <p style={{ ...H2, margin: '4px 0 6px' }}>종목별</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 58px 64px 52px', gap: 6, fontSize: 10, color: MUTED, padding: '4px 0', borderBottom: '1px solid #f1f5f9' }}>
            <span>종목</span><span style={{ textAlign: 'right' }}>등락</span><span style={{ textAlign: 'right' }}>매수 점수</span><span style={{ textAlign: 'right' }}>수익자</span>
          </div>
          {list.map((x) => {
            const r = rows[x.symbol];
            return (
              <button key={x.symbol} onClick={() => go(x)} style={{ display: 'grid', gridTemplateColumns: '1fr 58px 64px 52px', gap: 6, alignItems: 'center', width: '100%', padding: '10px 0', background: 'none', border: 'none', borderBottom: '1px solid #f8fafc', cursor: 'pointer', textAlign: 'left' }}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.name}</span>
                  <span style={{ display: 'block', fontSize: 10, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {x.from}{r?.driver ? ` · ${r.driver.label} ${r.driver.dir > 0 ? '매수' : '매도'} 주도` : ''}{r?.error ? ` · ${r.error}` : ''}
                  </span>
                </span>
                {!r ? <span style={{ gridColumn: 'span 3' }}><Skel h={14} /></span> : r.error ? <span style={{ gridColumn: 'span 3', fontSize: 11, color: MUTED, textAlign: 'right' }}>-</span> : (
                  <>
                    <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 800, color: signColor(r.change), fontVariantNumeric: 'tabular-nums' }}>{r.change > 0 ? '+' : ''}{r.change}%</span>
                    <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                      <span style={{ display: 'block', fontSize: 13, fontWeight: 800, color: GRADE_COLOR[r.grade] || '#0f172a' }}>{r.score ?? '-'}</span>
                      {r.prevScore != null && r.score !== r.prevScore && <span style={{ display: 'block', fontSize: 9, color: MUTED }}>{r.score > r.prevScore ? '▲' : '▼'}{Math.abs(r.score - r.prevScore)}</span>}
                    </span>
                    <span style={{ textAlign: 'right', fontSize: 12, fontWeight: 700, color: r.profit >= 50 ? UP : DOWN, fontVariantNumeric: 'tabular-nums' }}>{r.profit != null ? `${Math.round(r.profit)}%` : '-'}</span>
                  </>
                )}
              </button>
            );
          })}
          <p style={{ fontSize: 10, color: MUTED, margin: '8px 0 2px', lineHeight: 1.6 }}>
            매수 점수는 스캐너·AI 트레이더와 같은 엔진 점수(뉴스 제외, ▲▼는 하루 전 대비), 수익자는 보유 물량 중 수익 중인 비율(추정), 수급은 국내 종목의 그날 원인 1위예요. 종목을 누르면 그 종목 화면으로 가요.
          </p>
        </div>
      )}
    </Page>
  );
}

function Stat({ label, value, color }) {
  return (
    <div style={{ ...CARD, padding: '12px 10px', textAlign: 'center' }}>
      <p style={{ margin: 0, fontSize: 11, color: MUTED }}>{label}</p>
      <p style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>{value}</p>
    </div>
  );
}
