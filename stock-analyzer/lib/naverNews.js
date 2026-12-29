// 네이버 검색 API(뉴스) 공용 호출. 2027-01-25부터 바뀌는 제공 스펙에 맞춘다 (네이버 개발자센터 공지, 2026-12-28):
//   display 최대 20, sort=date(최신순) 미제공, Client ID당 하루 5,000건·초당 20건
// 그래서 항상 관련도순(sort=sim)으로 최대 20개를 받고, 최신순 정렬·기간 거르기는 여기서 한다.
export const NAVER_NEWS_MAX = 20;

const strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");

// 응답 items → 최신순 기사 목록 (maxAgeHours 가 있으면 그보다 오래된 기사는 뺀다)
export function toArticles(items, { maxAgeHours = null, now = Date.now() } = {}) {
  const cutoff = maxAgeHours ? now - maxAgeHours * 3600_000 : -Infinity;
  return (items || [])
    .map((it) => ({ ...it, ts: Date.parse(it.pubDate) || 0, title: strip(it.title), description: strip(it.description) }))
    .filter((it) => it.ts > cutoff)
    .sort((a, b) => b.ts - a.ts);
}

export async function searchNaverNews(query, { display = NAVER_NEWS_MAX, maxAgeHours = null, timeout = 8000 } = {}) {
  if (!process.env.NAVER_CLIENT_ID || !process.env.NAVER_CLIENT_SECRET) return [];
  const n = Math.min(NAVER_NEWS_MAX, Math.max(1, display));
  const res = await fetch(`https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(query)}&display=${n}&sort=sim`, {
    signal: AbortSignal.timeout(timeout),
    headers: { 'X-Naver-Client-Id': process.env.NAVER_CLIENT_ID, 'X-Naver-Client-Secret': process.env.NAVER_CLIENT_SECRET },
  });
  const data = await res.json();
  if (data.errorCode) throw new Error(`네이버 검색 ${data.errorCode}: ${data.errorMessage || ''}`.trim());
  return toArticles(data.items, { maxAgeHours });
}
