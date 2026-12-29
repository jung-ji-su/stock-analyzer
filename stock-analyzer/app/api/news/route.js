import { searchNaverNews } from '@/lib/naverNews';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim().slice(0, 60);

  if (!query) return Response.json({ articles: [] });
  try {
    // 관련도순 최대 20개 (네이버 검색 API 스펙: display ≤ 20)
    const items = await searchNaverNews(query);
    const allArticles = items.map(item => ({
      title: item.title,
      link: item.originallink || item.link,
      press: item.link.includes('news.naver.com') ? '네이버뉴스' : (() => { try { return new URL(item.originallink || item.link).hostname; } catch { return '기타'; } })(),
      time: new Date(item.pubDate).toLocaleDateString('ko-KR'),
      desc: item.description,
    }));

    // 화면에는 5개만, AI 분석용으로는 전부(최대 20개) 전달
    return Response.json({
      articles: allArticles.slice(0, 5),
      allArticles: allArticles,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}