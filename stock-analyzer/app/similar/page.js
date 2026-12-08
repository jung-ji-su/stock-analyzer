'use client';

// 닮은꼴 차트: 지금 종목의 최근 20거래일 모양과 가장 비슷했던 과거 구간(시총 상위 100종목 × 3년)을 찾아
// 그 뒤 20거래일이 어떻게 흘러갔는지 겹쳐 보여준다. 검색은 VM 수집기의 Oracle AI 벡터 검색(collector/src/similar.js).
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { Page, PageHeader, Chip, CARD, MUTED } from '@/components/ui';
import { loadStockList } from '@/lib/toss';
import SimilarPanel from '@/components/stock/SimilarPanel';

const KR = new Set(['KOSPI', 'KOSDAQ', 'KR_ETC']);

export default function SimilarPage() {
  return <Suspense><Similar /></Suspense>;
}

// 게스트용 예시 종목 (토스 종목 검색·관심종목은 로그인해야 써서)
const GUEST_PICKS = [['005930', '삼성전자'], ['000660', 'SK하이닉스'], ['005380', '현대차'], ['035420', 'NAVER'], ['035720', '카카오'], ['373220', 'LG에너지솔루션']];

function Similar() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [master, setMaster] = useState([]);
  const [wish, setWish] = useState([]);
  const [q, setQ] = useState('');
  const [stock, setStock] = useState(null); // { code, name }

  useEffect(() => {
    if (!user) return;
    loadStockList().then((l) => setMaster(l.filter(([, , m]) => KR.has(m)))).catch(() => {});
    // 관심종목(Firestore)은 로그인했을 때만 따로 받는다 (게스트는 Firestore 를 안 받게)
    import('@/lib/wishlist').then(({ loadWishlist }) => loadWishlist(user.uid)).then((w) => setWish(w.filter((x) => /^[0-9A-Z]{6}$/.test(x.symbol)))).catch(() => {});
  }, [user]);

  useEffect(() => {
    const code = params.get('stock');
    if (code) setStock({ code, name: params.get('name') || code });
  }, [params]);

  // 관심종목·주소에 저장된 이름은 깨져 있거나 영문일 수 있어서 토스 종목 목록의 한글 이름을 먼저 쓴다 (증시일정과 같은 방식)
  const names = useMemo(() => new Map(master.map(([c, n]) => [c, n])), [master]);
  const nameOf = (code, saved) => names.get(code) || (saved && !saved.includes('\uFFFD') ? saved : code);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return master.filter(([c, n]) => c.includes(s) || n.toLowerCase().includes(s)).slice(0, 8);
  }, [q, master]);

  const pick = (code, name) => { setQ(''); setStock({ code, name }); router.replace(`/similar?stock=${code}&name=${encodeURIComponent(name)}`); };

  return (
    <Page>
      <PageHeader title="🔮 닮은꼴 차트" sub="지금 차트와 모양이 가장 비슷했던 과거, 그 다음엔?" />

      {!user && (
        <div style={{ ...CARD, marginTop: 14, padding: 12 }}>
          <p style={{ fontSize: 12, color: MUTED, margin: '0 0 8px' }}>둘러보기 중이에요 · 예시 종목에서 골라 보세요 (검색은 로그인 후)</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {GUEST_PICKS.map(([c, n]) => <Chip key={c} active={stock?.code === c} onClick={() => pick(c, n)}>{n}</Chip>)}
          </div>
        </div>
      )}
      {user && <div style={{ ...CARD, marginTop: 14, padding: 12 }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="종목명 또는 코드 검색"
          style={{ width: '100%', padding: '10px 12px', borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
        {hits.map(([c, n]) => (
          <button key={c} onClick={() => pick(c, n)} style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '10px 4px', background: 'none', border: 'none', borderTop: '1px solid #f1f5f9', cursor: 'pointer', fontSize: 13 }}>
            <span style={{ fontWeight: 700, color: '#0f172a' }}>{n}</span><span style={{ color: MUTED }}>{c}</span>
          </button>
        ))}
        {!q && wish.length > 0 && (
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 10 }}>
            {wish.slice(0, 12).map((w) => <Chip key={w.symbol} active={stock?.code === w.symbol} onClick={() => pick(w.symbol, nameOf(w.symbol, w.name))}>{nameOf(w.symbol, w.name)}</Chip>)}
          </div>
        )}
      </div>}

      {!stock && (
        <div style={{ ...CARD, marginTop: 12, textAlign: 'center', padding: 28 }}>
          <div style={{ fontSize: 40 }}>🔮</div>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', margin: '8px 0 4px' }}>종목을 골라 보세요</p>
          <p style={{ fontSize: 12, color: MUTED, margin: 0, lineHeight: 1.6 }}>최근 20거래일 주가 흐름과 모양이 가장 비슷했던<br />과거 구간 12개를 찾아, 그 뒤 흐름을 겹쳐 보여줘요</p>
        </div>
      )}

      {stock && <SimilarPanel key={stock.code} code={stock.code} name={nameOf(stock.code, stock.name)} />}
    </Page>
  );
}
