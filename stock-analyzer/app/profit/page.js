'use client';

// 수익자 비율: "지금(또는 그날) 이 주식을 들고 있는 물량의 몇 %가 수익 중인가" 추정.
// 거래량으로 매수단가 분포를 쌓는 방식(증권사 매물대/筹码分布, Glassnode Percent Supply in Profit 과 같은 정의) — lib/holderProfit.js
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Page, PageHeader, Chip, CARD, MUTED } from '@/components/ui';
import HolderProfitPanel from '@/components/stock/HolderProfitPanel';

const PICKS = [['005930', '삼성전자'], ['000660', 'SK하이닉스'], ['005380', '현대차'], ['035420', 'NAVER'], ['035720', '카카오'], ['373220', 'LG에너지솔루션'], ['NVDA', '엔비디아'], ['TSLA', '테슬라']];

export default function ProfitPage() {
  return <Suspense><Profit /></Suspense>;
}

function Profit() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState([]);
  const code = params.get('stock') || '005930';
  const stock = useMemo(() => ({ code, name: params.get('name') || (code === '005930' ? '삼성전자' : code) }), [code, params]);

  // 검색 (300ms 디바운스)
  useEffect(() => {
    const s = q.trim();
    if (!s) return;
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(s)}`).then((r) => r.json()).then((d) => setHits((d.results || []).slice(0, 8))).catch(() => setHits([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const pick = (c, name) => { setQ(''); setHits([]); router.replace(`/profit?stock=${c}&name=${encodeURIComponent(name)}`); };

  return (
    <Page>
      <PageHeader title="🎯 수익자 비율" sub="이 주식을 들고 있는 사람들, 지금 몇 %가 수익 중일까?" />

      <div style={{ ...CARD, padding: 12 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="종목명 또는 코드 검색"
          style={{ width: '100%', padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
        {q.trim() && hits.map((h) => (
          <button key={h.symbol} onClick={() => pick(h.symbol, h.name)} style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '10px 4px', background: 'none', border: 'none', borderTop: '1px solid #f1f5f9', cursor: 'pointer', fontSize: 13 }}>
            <span style={{ fontWeight: 700, color: '#0f172a' }}>{h.name}</span><span style={{ color: MUTED }}>{h.symbol}</span>
          </button>
        ))}
        {!q && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 10, scrollbarWidth: 'none' }}>
            {PICKS.map(([c, n]) => <Chip key={c} active={stock.code === c} onClick={() => pick(c, n)}>{n}</Chip>)}
          </div>
        )}
      </div>

      <HolderProfitPanel key={stock.code} symbol={stock.code} />
    </Page>
  );
}
