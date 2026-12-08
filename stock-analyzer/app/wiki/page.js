'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { US_TERMS } from './usTerms';
import { KR_ETF } from './krEtf';
import { THEMES } from './themes';

const CAT_STYLE = {
    'IT': { bg: 'bg-blue-500', light: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700', chip: 'bg-blue-50 text-blue-700 border-blue-200' },
    'BIO': { bg: 'bg-emerald-500', light: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    'IND': { bg: 'bg-amber-500', light: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600', badge: 'bg-amber-100 text-amber-700', chip: 'bg-amber-50 text-amber-700 border-amber-200' },
    'LIFE': { bg: 'bg-rose-500', light: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600', badge: 'bg-rose-100 text-rose-700', chip: 'bg-rose-50 text-rose-700 border-rose-200' },
    'GREEN': { bg: 'bg-green-500', light: 'bg-green-50', border: 'border-green-200', text: 'text-green-600', badge: 'bg-green-100 text-green-700', chip: 'bg-green-50 text-green-700 border-green-200' },
    'FIN': { bg: 'bg-indigo-500', light: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700', chip: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    'MOB': { bg: 'bg-sky-500', light: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-600', badge: 'bg-sky-100 text-sky-700', chip: 'bg-sky-50 text-sky-700 border-sky-200' },
    'AGR': { bg: 'bg-lime-600', light: 'bg-lime-50', border: 'border-lime-200', text: 'text-lime-700', badge: 'bg-lime-100 text-lime-700', chip: 'bg-lime-50 text-lime-700 border-lime-200' },
};

const SCENARIOS = [
    {
        group: '⚡ 글로벌 이슈', color: 'red', items: [
            { icon: '⚔️', name: '전쟁·지정학 리스크', up: ['한화에어로스페이스 (방산)', 'LIG넥스원', 'KAI', '현대로템', '금·금ETF', 'S-Oil·SK이노베이션 (정유)'], down: ['대한항공·아시아나 (항공)', '하나투어·모두투어 (여행)', '글로벌 소비재주'], reason: '방산 수요 급증, 에너지 공급 불안으로 유가 급등. 금·달러 등 안전자산 선호 심리 폭발. 전쟁 인접 국가 리스크 프리미엄 확대.' },
            { icon: '🦠', name: '팬데믹·감염병 확산', up: ['씨젠·SD바이오센서 (진단키트)', '삼성바이오로직스 (CMO)', '쿠팡 (이커머스)', 'CJ대한통운 (물류)', '카카오·NAVER (비대면)'], down: ['대한항공 (항공)', '하나투어·호텔신라 (여행·면세)', '공연·스포츠·카지노'], reason: '비대면 소비 폭증, 방역 수요 급증, 이동 제한으로 오프라인 업종 직격. 코로나 때 씨젠 주가 10배 상승이 대표 사례.' },
            { icon: '📈', name: '금리 인상기', up: ['KB금융·신한지주 (은행 NIM 확대)', '삼성화재·DB손보 (보험 투자이익)', '미래에셋·키움증권'], down: ['카카오·크래프톤 (고PER 성장주)', 'SK리츠 (할인율↑)', 'GS건설 (금융비용↑)'], reason: '은행 예대마진 확대가 핵심. 성장주는 미래 이익 할인율 상승으로 밸류에이션 급락. 부동산·리츠도 대출 규제 강화로 타격.' },
            { icon: '📉', name: '금리 인하기', up: ['카카오·NAVER (성장주 재평가)', '에코프로비엠 (2차전지)', '현대건설 (건설 수요↑)', 'SK리츠 (배당 매력↑)'], down: ['KB금융·신한지주 (NIM 축소)', '삼성화재 (투자이익 감소)'], reason: '미래 현금흐름 할인율 하락 → 성장주 밸류에이션 상승. 부동산 수요 회복 기대, 리츠 배당 매력 부각.' },
            { icon: '🛢️', name: '유가 급등', up: ['S-Oil·SK이노베이션 (정유 마진↑)', 'HD현대중공업 (LNG선 수주↑)', 'OCI'], down: ['대한항공 (연료비 직격)', '롯데케미칼 (납사 원가↑)', '자동차·물류주'], reason: '원유 생산 기업 마진 확대. 정제 마진(크랙 스프레드) 동반 상승. 수입 에너지 의존 업종은 비용 직격탄.' },
            { icon: '🪙', name: '달러 강세 (원화 약세)', up: ['삼성전자·SK하이닉스 (반도체 수출↑)', '현대차·기아 (완성차 수출↑)', 'IT 수출주 전반'], down: ['대한항공 (달러 부채 부담)', '수입 소비재·여행'], reason: '달러 환산 수출 단가 상승으로 수출 기업 실적 개선. 수입 원가는 상승. 원화 약세 10원마다 삼성전자 수천억 환차익.' },
            { icon: '💵', name: '달러 약세 (원화 강세)', up: ['대한항공 (달러 부채·연료비 감소)', '항공·여행주', '수입 소비재'], down: ['삼성전자·SK하이닉스 (환차손)', '현대차·기아 (수출 채산성↓)'], reason: '수출 기업 달러 수익의 원화 환산액 감소. 수입 비용 감소, 해외여행 비용 절감으로 여행 수요 증가.' },
        ]
    },
    {
        group: '🇰🇷 국내 이슈', color: 'blue', items: [
            { icon: '🗳️', name: '대선·정권교체', up: ['공약 관련 테마주', '건설·인프라 (SOC 예산)', '신재생 또는 원전 (정책 방향에 따라)'], down: [], reason: '정책 수혜 기대감으로 선행 급등. 단 공약=실현이 아니어서 단기 테마에 그치는 경우 다수. 실제 예산 반영 여부 확인 필수.' },
            { icon: '🏠', name: '부동산 규제 완화', up: ['GS건설·현대건설 (분양 물량↑)', 'SK리츠 (부동산 매력↑)', '한샘·LX하우시스 (인테리어↑)'], down: [], reason: '주택 수요 회복 기대, 분양 시장 활성화. 인테리어·건자재까지 동반 수혜.' },
            { icon: '☀️', name: '폭염·이상기후', up: ['삼성전자·LG전자 (에어컨 판매↑)', '빙그레·롯데제과 (빙과류↑)', '한국전력 (전력 수요↑)'], down: ['농업주 (가뭄·흉작)'], reason: '냉방 수요 폭증, 전력 소비 급증. 폭염 지속 시 빙과·음료 매출 급증. 반대로 가뭄·홍수 시 농업주 타격.' },
            { icon: '🌊', name: '자연재해·대형사고', up: ['건설주 (재건 공사)', '삼성화재·DB손보 (보험료 인상 기대)', '방재장비주'], down: ['피해 지역 소재 기업'], reason: '재건 수요 급증, 보험 인식 강화 → 보험료 인상 기대. 단기 보험사 약세 후 중기 수혜로 전환.' },
            { icon: '📺', name: '한류·K-콘텐츠 열풍', up: ['HYBE·SM·JYP (K-POP)', '스튜디오드래곤 (드라마)', '아모레퍼시픽·코스맥스 (K-뷰티)', '하나투어 (관광)'], down: [], reason: '글로벌 팬덤 확장, 콘텐츠 IP 가치 상승. K-드라마 넷플릭스 1위 → K-뷰티·K-푸드 동반 소비 증가 패턴.' },
        ]
    },
    {
        group: '🚀 산업 트렌드', color: 'purple', items: [
            { icon: '🤖', name: 'AI 붐', up: ['SK하이닉스 (HBM 독보적 위치)', '한미반도체 (HBM 장비)', 'LS일렉트릭 (데이터센터 전력)', 'NAVER·카카오 (AI 서비스)'], down: [], reason: 'AI 학습용 GPU·HBM 수요 폭발적 증가. 데이터센터 전력 인프라 투자 급증. SK하이닉스 HBM 시장 점유율 50%+ 독점적 지위.' },
            { icon: '⚡', name: '전기차 확산', up: ['LG에너지솔루션·에코프로비엠 (배터리·소재)', '시그넷이브이 (충전인프라)', '현대차·기아'], down: ['내연기관 부품 전문사', '정유·주유소 (장기)'], reason: '배터리 수요 구조적 증가. IRA 수혜 기업 차별화. 충전 인프라 투자 전 세계 동시 확대.' },
            { icon: '👴', name: '고령화 사회', up: ['삼성바이오로직스·유한양행 (의약품)', '인바디 (의료기기)', '에이치피오 (건강기능식품)', '요양 서비스주'], down: [], reason: '의료비 지출 구조적 증가. 실버케어·건강관리 수요 폭발. 2030년 초고령사회 진입 확실한 장기 보장 테마.' },
            { icon: '🌏', name: '중국 경기 회복', up: ['아모레퍼시픽·코스맥스 (화장품)', '호텔신라 (면세)', 'POSCO홀딩스 (철강)', '하나투어 (중국 관광)'], down: [], reason: '중국 소비 회복 → K-뷰티·면세·철강 수요 직접 수혜. 중국 리오프닝 시 화장품주 1개월 내 30~50% 상승한 전례.' },
            { icon: '🌿', name: 'ESG·탄소중립', up: ['씨에스윈드·OCI (태양광·풍력)', '두산퓨얼셀 (수소)', '한솔제지 (친환경 포장)'], down: ['정유·석탄 관련주 (장기)', '탄소 배출 多 제조업'], reason: '탄소세 강화, 글로벌 ESG 펀드 자금 유입. RE100 가입 기업 증가 → 재생에너지 수요 급증.' },
        ]
    },
];

const TERMS = [
    {
        group: '📊 밸류에이션 지표',
        items: [
            {
                term: 'PER',
                full: '주가수익비율 (Price Earnings Ratio)',
                desc: '주가 ÷ 주당순이익(EPS). 기업이 버는 이익 대비 주가가 몇 배에 거래되는지를 나타냄. 낮을수록 저평가된 주식일 가능성이 높지만, 반드시 같은 업종 내에서 비교해야 의미 있음. 성장주는 미래 이익 기대감으로 PER이 높게 형성되고, 가치주나 경기순환주는 낮게 형성되는 경향.',
                ex: 'PER 10 = 이익의 10배 가격. 삼성전자 PER 10 vs 카카오 PER 50이면 단순 비교는 무의미 (업종이 다름)',
                tip: '같은 업종 경쟁사 PER과 비교하고, 최근 3년 자사 PER 추이도 확인하세요. 적자 기업은 PER 산출 자체가 불가능합니다.',
                caution: 'PER이 낮다고 무조건 좋은 게 아님. 실적이 나빠서 주가가 선반영한 경우도 있음 (이를 "PER 함정"이라 함)',
            },
            {
                term: 'PBR',
                full: '주가순자산비율 (Price Book-value Ratio)',
                desc: '주가 ÷ 주당순자산(BPS). 회사의 장부가치(순자산) 대비 주가 수준을 나타냄. PBR 1 미만이면 이론상 지금 당장 회사를 청산해도 투자금을 돌려받을 수 있다는 의미. 은행·금융주, 제조업처럼 자산이 많은 업종에서 특히 유용한 지표.',
                ex: 'PBR 0.6 = 순자산의 60%에 주식이 거래 중. 장부가 1조인 회사 시총이 6,000억이면 이론상 저평가',
                tip: '자산이 적은 플랫폼·소프트웨어 기업은 PBR이 10~30배도 정상. 업종 특성에 따라 적용 기준이 완전히 다릅니다.',
                caution: 'PBR이 낮아도 자산의 질이 나쁘면(부실 채권, 상각된 설비 등) 의미 없음. 자산의 실질 가치를 함께 봐야 함',
            },
            {
                term: 'EPS',
                full: '주당순이익 (Earnings Per Share)',
                desc: '당기순이익 ÷ 발행 주식수. 주주 1주당 귀속되는 이익을 나타냄. EPS가 높을수록, 그리고 매년 증가할수록 좋은 기업. PER 계산의 핵심 재료이기도 함 (PER = 주가 ÷ EPS). 분기·연간 실적 발표 때 전년 대비 EPS 성장률이 주가에 큰 영향을 줌.',
                ex: 'EPS 5,000원 + 주가 50,000원 → PER 10. EPS가 작년 3,000원 → 올해 5,000원이면 성장률 +67%',
                tip: '최근 4분기 연속 EPS 증가 + 증권사 EPS 전망치 상향 = 강력한 매수 신호로 봄',
                caution: '일회성 자산 매각 이익이 포함된 EPS는 부풀려질 수 있음. 영업이익 기반 EPS인지 확인 필요',
            },
            {
                term: 'ROE',
                full: '자기자본이익률 (Return On Equity)',
                desc: '순이익 ÷ 자기자본 × 100. 주주가 맡긴 돈으로 얼마나 효율적으로 이익을 내는지를 보여주는 핵심 지표. 워런 버핏이 가장 중시하는 지표 중 하나로, 10년 연속 ROE 15% 이상인 기업을 우량주로 봄. ROE가 높고 PBR도 낮으면 매우 매력적인 투자 대상.',
                ex: 'ROE 20% = 주주 자본 100만원으로 20만원 이익 창출. ROE 5%면 은행 예금과 별 차이 없는 수준',
                tip: 'ROE = 순이익률 × 자산회전율 × 레버리지. 어떤 요인이 ROE를 높이는지 분해해서 보세요 (듀퐁 분석)',
                caution: '부채를 과도하게 늘려서 ROE를 높인 경우 오히려 위험. 부채비율도 함께 확인해야 함',
            },
            {
                term: '배당수익률',
                full: 'Dividend Yield',
                desc: '주당 배당금 ÷ 현재 주가 × 100. 주식 투자 대비 배당으로 돌려받는 수익률. 은행 예금금리(현재 약 3~4%)보다 높으면 배당주로서 매력이 있음. 배당성향(순이익 중 배당으로 지급하는 비율)과 함께 보면 배당의 지속 가능성을 판단할 수 있음.',
                ex: '주가 40,000원 × 배당수익률 5% = 연간 2,000원 배당. 100주 보유 시 연 20만원 배당 수령',
                tip: '배당락일(보통 12월 마지막 거래일) 전에 매수해야 배당을 받을 수 있습니다. 배당락 다음날 주가는 배당금만큼 하락하는 경향.',
                caution: '배당수익률이 너무 높으면(10% 이상) 주가가 이미 많이 내려간 것일 수 있음. 배당 지속 가능성 확인 필수',
            },
            {
                term: '시가총액',
                full: 'Market Capitalization',
                desc: '주가 × 발행 주식수. 시장이 평가하는 기업의 현재 가치 총액. 코스피·코스닥 시총 순위가 곧 시장에서의 위상. 기업 간 규모 비교, 업종 내 점유율 파악에 활용. 시총이 커야 기관·외국인 투자자의 관심을 받아 유동성이 풍부함.',
                ex: '삼성전자 시총 350~450조 = 코스피 전체의 약 20% 차지. 코스피가 1% 움직이면 삼성전자 혼자 수조원 변동',
                tip: '시총 대비 매출액(PSR), 시총 대비 순현금(EV) 등 파생 지표도 함께 활용하면 더 정확한 가치 판단 가능',
                caution: '주가 × 주식수이므로 주식수가 많으면 주가가 낮아도 시총은 클 수 있음. 주가 단독으로 기업 크기를 판단하면 안 됨',
            },
            {
                term: 'EV/EBITDA',
                full: '기업가치 / 세전영업이익+감가상각',
                desc: '기업가치(EV = 시총 + 순부채) ÷ EBITDA(영업이익 + 감가상각비). PER보다 부채와 감가상각을 반영해 업종 간 비교에 유리. 특히 인수·합병(M&A) 시 적정 가격 산출에 많이 씀. 통신·제조·에너지처럼 설비투자가 많은 업종에서 유용.',
                ex: 'EV/EBITDA 5 = 현재 기업가치로 5년치 EBITDA를 버는 수준. 10 이하면 일반적으로 저평가로 봄',
                tip: '같은 업종 내에서 비교하는 게 원칙. 글로벌 동종 업체와 비교해 할인·프리미엄 여부를 판단하세요',
                caution: 'EBITDA는 이자·세금·감가상각 전 이익이라 실제 현금흐름과 다를 수 있음. FCF(잉여현금흐름)도 함께 확인',
            },
            {
                term: 'ROA',
                full: '총자산이익률 (Return On Assets)',
                desc: '당기순이익 ÷ 총자산 × 100. 회사가 보유한 모든 자산(자기자본 + 부채 포함)을 얼마나 효율적으로 활용해 이익을 내는지를 측정. ROE와 달리 부채 효과를 제거하고 순수한 자산 효율성을 봄. 제조업은 5% 이상, 금융업은 1% 이상이면 양호.',
                ex: 'ROA 8% = 총자산 100억짜리 회사가 8억 순이익. ROA 1%면 자산 운용이 매우 비효율적',
                tip: 'ROE가 높은데 ROA가 낮으면 부채를 많이 써서 ROE를 높인 것. 레버리지 리스크 주의',
                caution: '은행·보험은 특성상 ROA가 1~2%여도 정상. 업종별 기준이 완전히 다름',
            },
        ],
    },
    {
        group: '📈 차트 분석',
        items: [
            {
                term: '이동평균선',
                full: 'Moving Average (MA)',
                desc: '일정 기간 종가의 평균을 이은 선. 단기(5일·20일), 중기(60일), 장기(120일·200일)로 구분. 주가가 이동평균선 위에 있으면 상승 추세, 아래에 있으면 하락 추세로 판단. 여러 이동평균선이 한 곳에 모이면 곧 큰 방향성 움직임 예고 신호.',
                ex: '5일선 위 → 단기 강세. 주가가 20일선 아래로 이탈 → 단기 추세 전환 주의',
                tip: '단타는 5일·20일선 기준, 스윙은 20일·60일선 기준, 장기투자는 120일·200일선 기준으로 보는 것이 일반적',
                caution: '이동평균선은 과거 데이터 기반이라 후행성 있음. 단독 사용보다 다른 지표와 병행 사용 권장',
            },
            {
                term: '골든크로스',
                full: 'Golden Cross',
                desc: '단기 이동평균선이 장기 이동평균선을 아래에서 위로 돌파하는 것. 대표적으로 5일선이 20일선을, 또는 20일선이 60일선을 상향 돌파할 때 발생. 매수 신호로 해석하며, 거래량이 동반될 때 신뢰도가 크게 높아짐. 주가 바닥에서 발생하면 강력한 반등 시그널.',
                ex: '20일선(600원)이 60일선(580원) 위로 올라서면 골든크로스 → 중기 상승 추세 시작 신호',
                tip: '골든크로스 발생 후 이동평균선이 우상향하며 주가가 그 위에서 지지받으면 추세 지속 가능성 높음',
                caution: '속임수(False Signal) 주의. 횡보장에서 반복 발생하는 골든크로스는 신뢰도 낮음. 반드시 거래량 확인',
            },
            {
                term: '데드크로스',
                full: 'Dead Cross',
                desc: '단기 이동평균선이 장기 이동평균선을 위에서 아래로 이탈하는 것. 골든크로스의 반대. 하락 추세 전환 신호로 해석. 특히 20일선이 60일선 아래로 내려가면 중기 하락 추세 진입으로 판단. 이때 거래량이 급증하면 공포 매도가 쏟아지는 신호일 수 있음.',
                ex: '5일선(480원)이 20일선(510원) 아래로 이탈 → 단기 하락 전환. 이후 20일선도 60일선 아래면 더 위험',
                tip: '데드크로스 발생 후 반등 시 이동평균선이 저항으로 작용하는지 확인. 저항을 못 뚫으면 추가 하락 가능성',
                caution: '데드크로스가 발생해도 기업 펀더멘털이 좋으면 오히려 분할 매수 기회가 될 수 있음',
            },
            {
                term: 'RSI',
                full: '상대강도지수 (Relative Strength Index)',
                desc: '0~100 사이 값으로 과매수·과매도 상태를 나타내는 모멘텀 지표 (기본값: 14일). 70 이상이면 과매수(조정 가능성), 30 이하면 과매도(반등 가능성)로 해석. 50을 중심으로 위면 강세, 아래면 약세로 판단. 가격과 RSI가 서로 다른 방향으로 움직이는 다이버전스도 중요한 신호.',
                ex: 'RSI 80 돌파 → 단기 과열, 조정 주의. RSI 25 진입 → 과매도, 바닥 근접 가능성. RSI 50 상향 돌파 → 강세 전환',
                tip: '상승 추세에서는 RSI 40~50이 지지, 하락 추세에서는 RSI 55~65가 저항으로 작용하는 경우 많음',
                caution: '강한 추세장에서는 RSI 과매수 상태가 오래 지속될 수 있음. 추세 확인 없이 RSI만 보고 역매매하면 위험',
            },
            {
                term: '볼린저밴드',
                full: 'Bollinger Bands',
                desc: '중심선(20일 이동평균) ± 2 표준편차로 이루어진 3개의 선. 주가의 95%가 밴드 안에 들어온다는 통계적 성질 이용. 상단밴드 근접: 과열 / 하단밴드 근접: 침체 신호. 밴드가 좁아지는 수축(Squeeze) 이후 확장될 때 큰 방향성 움직임 발생하는 경우 많음.',
                ex: '하단밴드 터치 후 중심선 회귀 → 저점 매수 기회. 밴드 수축 3개월 이상 → 곧 큰 변동성 예고',
                tip: '밴드 폭 좁음 + 거래량 급감 = 수축 상태. 이후 거래량 급증과 함께 밴드 돌파 방향이 추세 방향',
                caution: '주가가 상단밴드를 타고 계속 오르는 경우도 있음(밴드워킹). 상단밴드 터치했다고 바로 매도하면 안 됨',
            },
            {
                term: 'MACD',
                full: '이동평균 수렴·발산 (Moving Average Convergence Divergence)',
                desc: '단기(12일) 지수이동평균 - 장기(26일) 지수이동평균의 차이(MACD선)와 그 9일 평균(시그널선)으로 구성. MACD선이 시그널선을 상향 돌파 → 매수 / 하향 이탈 → 매도. 두 선의 차이를 막대그래프로 나타낸 히스토그램도 중요.',
                ex: 'MACD선이 0선 위에서 시그널선 상향 돌파 → 강력 매수 신호. 히스토그램이 양(+)에서 줄어들면 모멘텀 약화',
                tip: 'MACD 다이버전스: 주가 신고점인데 MACD는 낮아지면 추세 전환 예고. 반대도 마찬가지',
                caution: 'MACD는 이동평균 기반이라 후행 지표. 횡보장에서 잦은 매매 신호로 손실 발생 가능. 추세장에서 효과적',
            },
            {
                term: '지지선·저항선',
                full: 'Support & Resistance',
                desc: '지지선: 하락하던 주가가 반복적으로 반등하는 가격대 (수요가 집중되는 구간). 저항선: 상승하던 주가가 반복적으로 막히는 가격대 (공급이 집중되는 구간). 저항선 돌파에 성공하면 그 가격이 새로운 지지선이 됨 (역할 전환). 심리적 가격대(5만원, 10만원 등)도 강한 지지·저항으로 작용.',
                ex: '60,000원을 3번 터치 후 반등 → 강한 지지선. 60,000원 돌파 성공 → 이제 60,000원이 지지, 70,000원이 다음 저항',
                tip: '지지·저항은 가격이 아니라 "구간"으로 이해. ±2~3% 범위 안에서 반응하는지 확인하세요',
                caution: '지지선이 무너지면 다음 지지선까지 빠르게 하락하는 경우 많음. 손절 기준선으로 활용하면 유용',
            },
            {
                term: '거래량',
                full: 'Volume',
                desc: '하루 동안 거래된 주식 수. 주가 움직임의 신뢰도를 검증하는 핵심 보조 지표. 주가↑+거래량↑ = 강한 상승(신뢰 높음). 주가↑+거래량↓ = 약한 상승(신뢰 낮음). 주가↓+거래량↑ = 공황 매도(바닥 가능성). 평균 대비 3~5배 거래량 폭증은 세력 개입·뉴스 이벤트 신호.',
                ex: '평소 100만주 거래되다가 갑자기 500만주 → 무슨 뉴스인지 확인 필수. 상한가 거래량 폭증 → 다음날 추가 상승 기대',
                tip: '거래량은 선행 지표. 주가 하락 중 거래량이 줄어들면 매도 세력 고갈 → 바닥 근접 신호일 수 있음',
                caution: '호재 뉴스 없이 거래량만 폭증하면 세력이 물량 털기 위한 매집·분산일 수 있으니 주의',
            },
        ],
    },
    {
        group: '🏛️ 시장 기초',
        items: [
            {
                term: '코스피·코스닥',
                full: 'KOSPI / KOSDAQ',
                desc: '코스피(유가증권시장): 삼성전자·현대차 등 대형 우량주 중심. 1980년 100포인트 출발. 코스닥: 중소·벤처·바이오 중심의 기술주 시장. 1996년 개설. 두 시장 합산 상장사 약 2,600개. 코스닥이 코스피보다 변동성이 높아 단기 급등락이 잦음.',
                ex: '코스피 2,500 = 1980년 기준 25배 성장. 코스닥은 2000년 닷컴 버블에 2,834까지 폭등 후 2003년 316으로 폭락한 전례',
                tip: '코스피200은 코스피 대표 200개 종목 지수 (선물·옵션의 기초자산). 코스닥150은 코스닥 대표 지수',
                caution: '코스닥은 상장 요건이 코스피보다 낮아 부실 기업·작전주 비율이 상대적으로 높음. 더 꼼꼼한 검증 필요',
            },
            {
                term: '상한가·하한가',
                full: '일일 가격 제한폭 ±30%',
                desc: '한국 증시의 하루 주가 등락 한도는 ±30%. 상한가 = 전일 종가 대비 +30% (최대 상승). 하한가 = -30% (최대 하락). 2015년 이전엔 ±15%였다가 확대됨. 미국·유럽 등 주요 증시에는 개별 종목 일일 제한폭이 없음. 상한가 연속 발생을 "상따"라고 부름.',
                ex: '10,000원 주식의 상한가 = 13,000원. 하한가 = 7,000원. 상한가 3일 연속이면 단순 계산 +120%',
                tip: '상한가 직전 대량 매수 → 다음날 갭 상승 노리는 전략을 "상따"라 하나, 리스크 매우 큼. 주린이에게 비추천',
                caution: '상한가 도달 시 매수 주문만 쌓이고 거래가 사실상 멈춤. 다음날 급락하는 경우도 빈번',
            },
            {
                term: '공매도',
                full: 'Short Selling',
                desc: '보유하지 않은 주식을 빌려서 매도한 뒤, 나중에 싸게 사서 갚아 차익을 내는 투자 방식. 주가 하락에 베팅. 기관·외국인만 사실상 활용 가능해 개인투자자에게 불리하다는 논란. 한국은 수차례 공매도 금지·재개를 반복. 공매도 잔고 비율이 높으면 숏스퀴즈 가능성 있음.',
                ex: '100만원에 주식 빌려 팔기 → 주가 70만원으로 하락 → 70만원에 사서 갚기 → 30만원 이익 (수수료 제외)',
                tip: '공매도 잔고율이 높은 종목 = 기관이 하락에 베팅 중. 반대로 숏스퀴즈 발생 시 폭등하기도 함',
                caution: '개인이 공매도하려면 증거금 140% 필요하고 조건이 까다로움. 잘못되면 이론상 손실이 무한대',
            },
            {
                term: '서킷브레이커',
                full: 'Circuit Breaker (CB)',
                desc: '주가 급락 시 거래를 일시 중단해 공황 매도를 막는 안전장치. 코스피·코스닥 지수 기준으로 발동. 1단계(-8%): 20분 거래 중단. 2단계(-15%): 20분 거래 중단. 3단계(-20%): 당일 거래 전면 종료. 하루에 각 단계별로 1번씩만 발동 가능. 1998년 IMF 사태 이후 도입.',
                ex: '2020년 3월 13일 코로나 폭락 시 코스피 서킷브레이커 발동. 코스피 8% 넘게 하락하며 20분 거래 중단',
                tip: '서킷브레이커 발동 = 시장 극단적 공포 상태. 역사적으로 발동 후 1~3개월 내 반등한 경우가 많음 (역발상 기회)',
                caution: '서킷브레이커 중단 후 재개 시 추가 매도 물량이 쏟아지며 더 하락하는 경우도 있음',
            },
            {
                term: '액면분할',
                full: 'Stock Split',
                desc: '주식 1주를 여러 주로 쪼개는 것. 주가가 낮아져 소액 투자자 접근성이 높아짐. 주식수는 늘지만 시가총액은 동일. 유동성이 증가해 거래가 활발해지는 효과. 미국에서는 주가 500달러 이상이면 액면분할 고려하는 경향. 분할 발표만으로 주가 상승하는 경우 많음.',
                ex: '삼성전자 2018년 50:1 액면분할: 2,650,000원 → 53,000원. 이후 개인 투자 접근성 크게 향상',
                tip: '애플·테슬라 등 미국 빅테크는 주기적으로 액면분할해 개인 접근성 유지. 분할 발표 시 단기 주가 상승 기대',
                caution: '액면분할은 파이를 더 많이 자르는 것. 총 가치는 그대로이므로 실질 이익이 생기는 건 아님',
            },
            {
                term: '유상증자·무상증자',
                full: 'Rights Offering / Stock Dividend',
                desc: '유상증자: 회사가 새 주식을 발행해 자금 조달. 기존 주주 지분 희석 → 주가 하락 요인. 목적(사업 확장 vs 빚 상환)이 매우 중요. 무상증자: 이익잉여금으로 무료 주식 배정. 주가는 하락하나 총 가치 동일. 무상증자는 오히려 주가에 긍정적 반응하는 경우 많음.',
                ex: '유상증자 발표 후 주가 10% 급락 흔함. 무상증자 1:1 발표 → 주가 반토막이지만 주식수 2배 → 총 가치 동일',
                tip: '유상증자 목적 확인: "신사업 투자"면 긍정적, "채무 상환·운영자금"이면 부정적 신호',
                caution: '주주배정 유상증자 청약을 포기하면 지분이 희석됨. 청약 여부를 반드시 확인하고 결정할 것',
            },
            {
                term: '자사주 매입',
                full: 'Share Buyback (자사주 취득)',
                desc: '회사가 시장에서 자기 회사 주식을 사들이는 것. 유통 주식수 감소 → 주당 가치 상승 효과. 배당과 함께 대표적인 주주환원 정책. 미국에서는 배당보다 자사주 매입이 더 큰 주주환원 수단. 자사주 소각(매입 후 없애버리기)이면 효과가 더 강력.',
                ex: '주식수 1,000만주 중 100만주 자사주 매입·소각 → 유통 주식수 900만주 → 주당 EPS·배당 10% 증가 효과',
                tip: '자사주 매입 공시 발표 = 단기 주가 상승 촉매. 취득 기간·규모·재원을 확인하세요',
                caution: '자사주 매입 후 소각 없이 임직원 스톡옵션으로 사용하면 주주 이익이 줄어드는 효과',
            },
            {
                term: '숏스퀴즈',
                full: 'Short Squeeze',
                desc: '공매도 세력이 주가 급등으로 손실이 발생할 때, 손절을 위해 주식을 대량 매수하면서 주가가 추가 폭등하는 연쇄 반응. 공매도 잔고 비율이 높은 종목에서 발생 가능성. 예상치 못한 호재나 개인투자자의 집단 매수로 촉발. 폭등 후 급락하는 경우도 많아 위험.',
                ex: '2021년 게임스탑: 레딧 개미 집단 매수 → 공매도 세력 손절 매수 → 20달러 → 480달러 폭등 (+2,700%)',
                tip: '숏스퀴즈 가능 종목 조건: 공매도 잔고율 높음 + 유통 주식수 적음 + 갑작스러운 호재 or 집단 매수',
                caution: '숏스퀴즈 고점에서 매수하면 이후 급락 피해 직격. 이미 많이 오른 후 따라가는 건 매우 위험',
            },
        ],
    },
];

const QUOTES = [
    { author: '워런 버핏', title: '오마하의 현인 · 버크셔 해서웨이 회장', cl: 'border-blue-400 bg-blue-50', tc: 'text-blue-700', quotes: ['남들이 탐욕스러울 때 두려워하고, 남들이 두려워할 때 탐욕스러워라.', '10년을 보유할 자신이 없다면 10분도 보유하지 마라.', '주식시장은 참을성 없는 사람에게서 참을성 있는 사람으로 돈을 이전하는 장치다.', '훌륭한 기업을 적정 가격에 사는 것이, 적정 기업을 훌륭한 가격에 사는 것보다 낫다.', '위험은 자신이 무엇을 하고 있는지 모르는 데서 온다.'] },
    { author: '피터 린치', title: '마젤란 펀드 · 연평균 29% 수익률', cl: 'border-emerald-400 bg-emerald-50', tc: 'text-emerald-700', quotes: ['당신이 아는 것에 투자하라. 일상에서 좋은 종목의 힌트를 찾을 수 있다.', '주식 하락을 두려워하는 것은 봄이 오기 전 겨울을 두려워하는 것과 같다.', '투자자가 시장 폭락에 대비하다 잃은 돈이 실제 폭락으로 잃은 돈보다 더 많다.', '결국 주가는 기업의 실적을 따라간다. 그것만 기억하면 된다.'] },
    { author: '벤저민 그레이엄', title: '가치투자의 아버지 · 워런 버핏의 스승', cl: 'border-amber-400 bg-amber-50', tc: 'text-amber-700', quotes: ['단기적으로 주식시장은 투표기계지만, 장기적으로는 저울이다.', '투자의 첫 번째 원칙은 절대 돈을 잃지 않는 것. 두 번째는 첫 번째를 절대 잊지 않는 것.', '안전마진(Margin of Safety) — 내재가치보다 충분히 싸게 사야 한다.'] },
    { author: '레이 달리오', title: '브리지워터 창업자 · 올웨더 포트폴리오', cl: 'border-purple-400 bg-purple-50', tc: 'text-purple-700', quotes: ['분산투자는 공짜 점심이다.', '고통 + 성찰 = 성장.', '경제는 기계처럼 움직인다. 패턴을 이해하면 예측 가능하다.'] },
    { author: '존 템플턴', title: '글로벌 투자의 선구자', cl: 'border-red-400 bg-red-50', tc: 'text-red-700', quotes: ['최고의 매수 타이밍은 길거리에 피가 낭자할 때다.', '비관론이 극에 달할 때 강세장이 태어난다.'] },
    { author: '앙드레 코스톨라니', title: '유럽 최고의 투자 철학자', cl: 'border-teal-400 bg-teal-50', tc: 'text-teal-700', quotes: ['주식을 사고 수면제를 먹어라. 깨어났을 때 부자가 되어 있을 것이다.', '경제학자들은 왜 어제 예측이 틀렸는지는 절대 모른다.'] },
    { author: '제시 리버모어', title: '월스트리트의 전설적 트레이더', cl: 'border-gray-400 bg-gray-50', tc: 'text-gray-600', quotes: ['주식시장에서 돈은 인내심으로 번다. 잦은 매매가 아니라 올바른 판단과 기다림이 수익을 낸다.', '시장을 이기려 하지 마라. 시장과 함께 움직여라.'] },
];

const HISTORY = [
    {
        type: 'crash',
        year: '1929',
        title: '대공황 — 검은 목요일·화요일',
        impact: '미국 다우존스 -89%, 10년간 세계 대침체',
        timeline: ['1920s: 과도한 신용 매수·투기 과열로 자산 거품 형성', '1929.10.24: 검은 목요일 — 하루 12.8% 폭락, 거래소 패닉', '1929.10.29: 검은 화요일 — 추가 11.7% 폭락, 기록적 거래량', '1932: 고점 대비 다우 -89%, 실업률 25% 도달', '1933: 루스벨트 뉴딜 정책 시행 → 점진적 회복 시작'],
        kr_impact: '당시 한국은 일제강점기로 직접적 증시 영향은 없었으나, 세계 경기침체로 수출·농산물 가격 폭락. 농촌 경제 심각한 타격.',
        benefit: [],
        damage: ['모든 주식', '은행·금융주', '부동산'],
        lesson: '레버리지(빚투) 투자의 치명적 위험성. 과도한 신용 매수가 시장 전체를 무너뜨릴 수 있음. 이후 SEC 설립, 증권법·은행법 제정의 계기.',
    },
    {
        type: 'crash',
        year: '1987',
        title: '블랙 먼데이 — 역대 최대 단일 하락',
        impact: '다우존스 하루 -22.6%, 나스닥 -11.4%',
        timeline: ['1987.10.14~16: 이란 관련 지정학 우려, 무역 적자 발표로 3일 연속 하락', '1987.10.19(월): 개장과 동시에 프로그램 매매 폭발 → 하루 -22.6%', '전 세계 동시 폭락: 홍콩 -45%, 호주 -41%, 영국 -26%', '미 연준 즉각 유동성 공급 → 빠른 회복 시작', '1987년 말: 손실 대부분 회복'],
        kr_impact: '국내 종합주가지수도 동반 하락. 당시 우리 증시는 규모가 작아 상대적으로 영향 제한적. 오히려 1988년 서울올림픽 기대감으로 상승 추세 유지.',
        benefit: ['채권', '현금'],
        damage: ['전 세계 주식'],
        lesson: '프로그램 매매(컴퓨터 자동 거래)의 연쇄 충격 가능성. 이 사건을 계기로 서킷브레이커·사이드카 제도가 전 세계 증시에 도입됨.',
    },
    {
        type: 'crash',
        year: '1997',
        title: 'IMF 외환위기 — 한국판 경제 위기',
        impact: '원달러 환율 2,200원 돌파, 코스피 반토막, 실업자 150만명',
        timeline: ['1997.7: 태국 밧화 폭락으로 아시아 외환위기 시작', '1997.10: 한국 외환보유고 사실상 고갈 (39억달러)', '1997.11.21: 한국 IMF에 구제금융 신청 — 195억달러', '1998.1: 원달러 환율 2,200원 돌파 (6개월 전 880원)', '대우그룹 부도, 기아차 법정관리, 30대 그룹 절반 해체', '국민 금모으기 운동: 350만명 참여, 금 227톤·21억달러 모금', '2001.8: IMF 구제금융 조기 완전 상환'],
        kr_impact: '코스피 1,145(1994년 고점) → 280(1998년 저점) -75% 폭락. IMF 구제금융 기간 GDP -5.8% 역성장. 대기업 부도로 수백만명 실직.',
        benefit: ['달러·외화 자산', '금', '미국 채권'],
        damage: ['한국 주식 전체', '부동산', '건설·금융·대기업'],
        lesson: '단기 외채 과다 + 기업 과잉 부채의 시스템 위험. 외환보유고 관리의 중요성. 이후 한국 기업 부채비율 급감, 외환보유고 세계 9위 수준으로 강화.',
    },
    {
        type: 'crash',
        year: '2000',
        title: '닷컴 버블 붕괴 — 인터넷 거품의 붕괴',
        impact: '나스닥 -78% (2000~2002), 코스닥 고점 대비 -90%',
        timeline: ['1999: 인터넷 기업에 묻지마 투자. 코스닥 1년 만에 10배 상승', '2000.3.10: 나스닥 5,049 고점 기록', '2000.3~4: 닷컴 기업 실적 발표 쇼크 → 폭락 시작', '2001.9.11: 9.11 테러로 추가 하락', '2002.10: 나스닥 1,114까지 하락 (-78%)'],
        kr_impact: '코스닥 1999.12 고점 2,834 → 2002.10 저점 315 (-89%). 수많은 인터넷 벤처기업 파산. "닷컴" 이름만 붙여도 주가 폭등하던 시대의 종말.',
        benefit: ['가치주', '배당주', '금'],
        damage: ['인터넷·IT주', '코스닥 전체', '벤처기업'],
        lesson: '수익 모델 없는 성장 스토리의 한계. "신경제론"의 허구. 주가는 결국 실적을 따라감. PER·매출 없이 "가입자수·페이지뷰"로 평가받던 기업들의 몰락.',
    },
    {
        type: 'crash',
        year: '2008',
        title: '글로벌 금융위기 — 100년 만의 최대 위기',
        impact: '코스피 -54%, S&P500 -57%, 전 세계 GDP 감소',
        timeline: ['2007: 미국 서브프라임 모기지 연체율 상승 시작', '2008.3: 베어스턴스 JP모건에 헐값 매각', '2008.9.15: 리먼 브라더스 파산 신청 (부채 6,130억달러)', '2008.9~10: 전 세계 금융시장 마비, 은행 간 대출 중단', '각국 중앙은행 긴급 금리 인하, 양적완화(QE) 시작', '2009.3: S&P500 666포인트 바닥 → 역대 최장 강세장 시작'],
        kr_impact: '코스피 2,085(2007.10) → 892(2008.10) -54% 폭락. 외국인 자금 대규모 이탈, 원달러 환율 1,500원 돌파. 수출 대기업 환율 수혜로 상대적 선방.',
        benefit: ['달러·미국채', '금', '수출주 (환율 수혜)'],
        damage: ['금융·은행주', '건설·부동산', '증권주'],
        lesson: '금융 파생상품의 복잡성과 시스템 리스크. "집값은 절대 안 떨어진다"는 믿음이 만든 버블. 이후 바젤III 은행 자본 규제 강화, 파생상품 규제 도입.',
    },
    {
        type: 'crash',
        year: '2020',
        title: '코로나19 폭락 & 역대급 V자 반등',
        impact: '코스피 33일 만에 -35%, 이후 8개월 만에 신고가',
        timeline: ['2020.1: 코로나19 중국 확산 시작', '2020.2.20~3.19: 33일 만에 코스피 2,200 → 1,457 (-35%)', '2020.3.19: 코스피 서킷브레이커 발동 + 바닥 형성', '2020.3~4: 동학개미 운동 — 개인 순매수 30조원 (외국인 매도 흡수)', '각국 중앙은행 제로금리 + 무제한 양적완화', '2020.11: 화이자 백신 성공 발표 → 회복 가속', '2021.1: 코스피 3,000 돌파 신고가'],
        kr_impact: '1,457(바닥) → 3,316(2021년 고점). 상승률 +128%. 삼성전자 94,800원 신고가. 바이오·비대면·2차전지 주도 역대급 상승장.',
        benefit: ['바이오·진단키트', '비대면·이커머스', '2차전지', '반도체'],
        damage: ['항공·여행·호텔', '공연·스포츠', '오프라인 유통'],
        lesson: '공포 극점에서 매수한 동학개미들이 역대급 수익. "폭락은 기회"라는 장기 투자 원칙의 교과서적 증명. 정부·중앙은행의 빠른 대응이 회복을 앞당김.',
    },
    {
        type: 'crash',
        year: '2022',
        title: '금리인상發 성장주 폭락',
        impact: '나스닥 -33%, 카카오·네이버 각 -60%↑, 2차전지 -50%↑',
        timeline: ['2021.11: 미 연준 테이퍼링(양적완화 축소) 시사', '2022.3: 첫 금리 인상 (0.25%) → 이후 4번 연속 자이언트스텝(0.75%)', '2022.5: 루나·테라 가상화폐 폭락 (-99%)', '2022.11: FTX 거래소 파산 (2위 거래소), 코인 시장 붕괴', '2022년 말: 기준금리 0.25% → 4.5% (40년 만의 최대 인상폭)', '2023.3: 미국 실리콘밸리은행(SVB) 파산 → 금리 인상 부작용 본격화'],
        kr_impact: '코스피 3,300(고점) → 2,155(저점) -35%. 카카오 -66%, NAVER -55%, 에코프로비엠 -62%. 성장주 전반 반토막.',
        benefit: ['은행·보험', '달러·미국채', '에너지·정유주'],
        damage: ['성장주·플랫폼', '2차전지·바이오', '가상화폐', '부동산·리츠'],
        lesson: '금리와 성장주 밸류에이션의 역관계. 제로금리 시대의 과도한 성장주 밸류에이션의 후폭풍. 유동성(돈의 양)이 자산 시장에 미치는 절대적 영향력.',
    },
    {
        type: 'boom',
        year: '2009~2021',
        title: '역대 최장 강세장 — 12년의 불마켓',
        impact: 'S&P500 666 → 4,818 (+623%), 나스닥 +1,400%',
        timeline: ['2009.3: S&P500 666 바닥 — 역대 최장 강세장 시작', '각국 제로금리 + 양적완화로 풍부한 유동성 공급', '2012~2015: 빅테크(FAANG) 본격 성장', '2017: 트럼프 감세 정책으로 기업 이익 급증', '2020: 코로나 폭락 후 전례 없는 속도로 회복', '2021.11: 나스닥 16,212 고점 — 12년 강세장 마무리'],
        kr_impact: '코스피도 2009년 890 → 2021년 3,316 (+272% 상승). 삼성전자·현대차 등 수출 대기업 실적 개선. 국내 개인 투자자 주식 시장 참여 급증.',
        benefit: ['성장주·기술주 전체', '부동산', '가상화폐', '원자재'],
        damage: ['현금 보유자 (인플레이션 손실)'],
        lesson: '"시장을 이기려 하지 말고 시간을 사라." 인덱스 펀드 장기 보유 전략의 완벽한 증명. 유동성과 저금리가 만든 12년간의 자산 가격 상승.',
    },
    {
        type: 'boom',
        year: '2021',
        title: '게임스탑 숏스퀴즈 — 개미의 반란',
        impact: '게임스탑 주가 20달러 → 483달러 (+2,715%)',
        timeline: ['2021.1.11: 레딧(Reddit) WallStreetBets 커뮤니티에서 게임스탑 매수 운동 시작', '헤지펀드 멜빈캐피탈 등이 게임스탑 주식의 140%를 공매도 중', '2021.1.27: 로빈후드 등 개인 투자 앱에서 게임스탑 매수 제한 조치', '매수 제한에 분노한 개인들이 추가 집결 → 법적 소송', '헤지펀드들 손절 매수 → 숏스퀴즈 → 폭등 연쇄', '멜빈캐피탈 -53% 손실, 이후 폐업'],
        kr_impact: '한국에서도 유사한 "동학개미" 집단 행동 관심 증가. 공매도 규제 강화 여론 확산. 개인 투자자 권리 인식 변화의 계기.',
        benefit: ['게임스탑', '공매도 잔고 높은 종목들 (숏스퀴즈 연쇄)'],
        damage: ['공매도 헤지펀드 (멜빈캐피탈 폐업)', '로빈후드 신뢰도'],
        lesson: '소셜미디어 시대 개인투자자의 집단적 힘. 기관의 공매도 전략이 개인의 집단 행동에 취약함을 증명. 이후 공매도 규제 논의 전 세계적으로 확산.',
    },
    {
        type: 'boom',
        year: '2023~2024',
        title: 'AI 붐 — 엔비디아 신화',
        impact: '엔비디아 +240% (1년), 시가총액 3조달러 돌파 (세계 1위)',
        timeline: ['2022.11.30: OpenAI ChatGPT 출시 → AI 시대 개막', '2023: 엔비디아 GPU 수요 폭발, 공급 부족 사태', '2023.5: 엔비디아 분기 실적 +262% → 주가 하루 +25%', '국내 SK하이닉스 HBM(고대역폭메모리) 독보적 위치 확인', '2024: 마이크로소프트·구글·아마존 AI 인프라 투자 수십조원', '데이터센터 전력 수요 급증 → 발전·전력 설비주 동반 급등'],
        kr_impact: 'SK하이닉스 +130% (HBM 독점 수혜). 한미반도체 +200%↑ (HBM 접합 장비 독점). 삼성전자 HBM 경쟁 가세. LS일렉트릭 등 전력 인프라주도 동반 상승.',
        benefit: ['반도체(HBM·GPU)', '데이터센터 전력·냉각', 'AI 소프트웨어', '클라우드'],
        damage: ['전통 소프트웨어 (AI 대체 우려)', 'CPU 전문 기업'],
        lesson: '기술 패러다임 전환 초입에서의 투자 기회. 직접적 수혜(GPU)뿐 아니라 인프라(전력·냉각·통신)까지 연쇄 수혜 확인. AI는 단일 기업이 아닌 생태계 전체의 성장.',
    },
];

const TABS = [
    { id: 'theme', label: '테마별 주식', icon: '🗂️' },
    { id: 'scenario', label: '상황별 수혜주', icon: '🌍' },
    { id: 'terms', label: '용어 사전', icon: '💡' },
    { id: 'us', label: '미국주식', icon: '🇺🇸' },
    { id: 'etf', label: '국내 ETF', icon: '📦' },
    { id: 'quotes', label: '거장 명언', icon: '🏆' },
    { id: 'history', label: '역사적 사건', icon: '📰' },
];

const SC_COLOR = {
    red: { header: 'bg-red-50 border-red-100', badge: 'bg-red-100 text-red-600' },
    blue: { header: 'bg-blue-50 border-blue-100', badge: 'bg-blue-100 text-blue-600' },
    purple: { header: 'bg-purple-50 border-purple-100', badge: 'bg-purple-100 text-purple-600' },
};

// 오늘의 용어: 한국 날짜 기준으로 하루 하나 (모든 기기에서 같은 용어)
const ALL_TERMS = [['terms', TERMS], ['us', US_TERMS], ['etf', KR_ETF]].flatMap(([tabId, groups]) => groups.flatMap((g) => g.items.map((item) => ({ ...item, tabId }))));
function todaysTerm() {
    const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
    const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 864e5);
    return ALL_TERMS[(n * 7) % ALL_TERMS.length];
}

export default function WikiPage() {
    return <Suspense><Wiki /></Suspense>;
}

function Wiki() {
    const router = useRouter();
    const params = useSearchParams();
    const [tab, setTab] = useState('theme');
    // 홈 종목정보 탭의 테마 칩으로 오면 그 테마를 펼친 채 시작 (?theme=반도체)
    const [openTheme, setOpenTheme] = useState(() => {
        const t = params.get('theme');
        const cat = t && THEMES.find((c) => c.items.some((i) => i.name === t));
        return cat ? `${cat.key}-${t}` : null;
    });
    // 테마 칩으로 왔으면 펼친 테마까지 스크롤
    useEffect(() => {
        if (openTheme) document.getElementById(`theme-${openTheme}`)?.scrollIntoView({ block: 'center' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 들어올 때 한 번만
    }, []);
    const [openScenario, setOpenScenario] = useState(null);
    const [openTerm, setOpenTerm] = useState(null);

    const goToChart = (stockName) => {
        const clean = stockName.replace(/\(.*?\)/g, '').trim();
        router.push(`/?q=${encodeURIComponent(clean)}`);
    };

    return (
        <main className="min-h-screen bg-[#F0F4F8] pb-24">
            <div className="max-w-md mx-auto px-3.5 pt-5">
                <div className="mb-3">
                    <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900">📖 주식 백과사전</h1>
                    <p className="text-xs text-slate-400 mt-0.5">주린이를 위한 주식 지식 한눈에 보기</p>
                </div>

                {/* 오늘의 용어 */}
                {(() => {
                    const d = todaysTerm();
                    return (
                        <button onClick={() => { setTab(d.tabId); setOpenTerm(d.term); }}
                            className="w-full text-left mb-3 bg-gradient-to-br from-slate-900 via-[#1e3a5f] to-blue-800 rounded-[20px] p-4 shadow-[0_8px_24px_rgba(15,23,42,0.18)]">
                            <p className="text-[11px] font-bold text-white/50 mb-1">📖 오늘의 용어</p>
                            <p className="text-base font-bold text-white">{d.term} <span className="text-xs font-normal text-white/50">{d.full}</span></p>
                            <p className="text-xs text-white/75 leading-relaxed mt-1.5 line-clamp-2">{d.desc}</p>
                            <p className="text-[11px] text-indigo-200 mt-2 font-semibold">자세히 보기 →</p>
                        </button>
                    );
                })()}

                {/* 탭 */}
                <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-hide">
                    {TABS.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ${tab === t.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 border border-slate-200'
                                }`}>
                            <span className="text-sm">{t.icon}</span><span>{t.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── 테마별 주식 ── */}
                {tab === 'theme' && (
                    <div className="space-y-4">
                        {THEMES.map((cat) => {
                            const s = CAT_STYLE[cat.key];
                            return (
                                <div key={cat.key} className={`rounded-[20px] border overflow-hidden ${s.border}`}>
                                    <div className={`flex items-center gap-2.5 px-4 py-3.5 ${s.light}`}>
                                        <div className={`w-3 h-3 rounded-full ${s.bg} flex-shrink-0`} />
                                        <p className={`font-bold text-sm ${s.text}`}>{cat.category}</p>
                                        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-semibold ${s.badge}`}>{cat.items.length}개 테마</span>
                                    </div>
                                    <div className="bg-white divide-y divide-gray-100">
                                        {cat.items.map((item) => {
                                            const key = `${cat.key}-${item.name}`;
                                            const isOpen = openTheme === key;
                                            const total = item.major.length + item.mid.length;
                                            return (
                                                <div key={item.name} id={`theme-${key}`}>
                                                    <button onClick={() => setOpenTheme(isOpen ? null : key)}
                                                        className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50 transition-colors">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-semibold text-sm text-gray-800">{item.name}</span>
                                                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${s.badge}`}>{total}종목</span>
                                                        </div>
                                                        <span className={`text-gray-300 text-xs transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>▶</span>
                                                    </button>
                                                    {isOpen && (
                                                        <div className={`border-t ${s.border} ${s.light} px-4 pt-3 pb-4 space-y-3`}>
                                                            <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                                                            <div className={`rounded-xl p-3 bg-white border ${s.border}`}>
                                                                <p className={`text-xs font-bold mb-2 ${s.text}`}>📈 이럴 때 오릅니다</p>
                                                                <ul className="space-y-1.5">
                                                                    {item.when.map((w, i) => (
                                                                        <li key={i} className="flex gap-2 text-xs text-gray-600">
                                                                            <span className={`font-bold flex-shrink-0 ${s.text}`}>·</span><span>{w}</span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                            <div>
                                                                <p className="text-xs font-bold text-gray-500 mb-2">👑 대표주 (대형주) — 클릭 시 차트 이동</p>
                                                                <div className="flex flex-wrap gap-1.5 mb-3">
                                                                    {item.major.map(name => (
                                                                        <button key={name} onClick={() => goToChart(name)}
                                                                            className={`text-xs px-2.5 py-1.5 rounded-lg font-bold border-2 ${s.chip} active:scale-95 transition-transform`}>
                                                                            {name} ↗
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                                <p className="text-xs font-bold text-gray-400 mb-2">📌 관련 종목 — 클릭 시 차트 이동</p>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {item.mid.map(name => (
                                                                        <button key={name} onClick={() => goToChart(name)}
                                                                            className="text-xs px-2 py-1 rounded-lg bg-white text-gray-600 border border-gray-200 hover:border-gray-400 active:scale-95 transition-all">
                                                                            {name}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ── 상황별 수혜주 ── */}
                {tab === 'scenario' && (
                    <div className="space-y-6">
                        {SCENARIOS.map((group) => {
                            const gc = SC_COLOR[group.color];
                            return (
                                <div key={group.group}>
                                    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl mb-2 border ${gc.header}`}>
                                        <span className="text-sm font-bold text-gray-700">{group.group}</span>
                                        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-semibold ${gc.badge}`}>{group.items.length}개</span>
                                    </div>
                                    <div className="space-y-2">
                                        {group.items.map((sc) => {
                                            const isOpen = openScenario === sc.name;
                                            return (
                                                <div key={sc.name} className="bg-white rounded-[20px] border border-gray-100 overflow-hidden shadow-sm">
                                                    <button onClick={() => setOpenScenario(isOpen ? null : sc.name)}
                                                        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors">
                                                        <span className="text-xl">{sc.icon}</span>
                                                        <span className="font-semibold text-sm text-gray-800 flex-1">{sc.name}</span>
                                                        <span className={`text-gray-300 text-xs transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>▶</span>
                                                    </button>
                                                    {isOpen && (
                                                        <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100 space-y-3 pt-3">
                                                            {sc.up.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold text-red-500 mb-1.5">↑ 수혜 업종·종목</p>
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {sc.up.map(s2 => <span key={s2} className="text-xs bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-full">{s2}</span>)}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {sc.down.length > 0 && (
                                                                <div>
                                                                    <p className="text-xs font-bold text-blue-500 mb-1.5">↓ 피해 업종·종목</p>
                                                                    <div className="flex flex-wrap gap-1.5">
                                                                        {sc.down.map(s2 => <span key={s2} className="text-xs bg-blue-50 text-blue-600 border border-blue-100 px-2 py-0.5 rounded-full">{s2}</span>)}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            <div className="bg-white rounded-xl p-3 border border-gray-100">
                                                                <p className="text-xs font-bold text-gray-500 mb-1">💬 이유</p>
                                                                <p className="text-xs text-gray-600 leading-relaxed">{sc.reason}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ── 용어 사전 ── */}
                {(tab === 'terms' || tab === 'us' || tab === 'etf') && (
                    <div className="space-y-4">
                        {tab === 'us' && (
                            <p className="text-xs text-gray-500 leading-relaxed px-1">미국 주식을 처음 접하는 분을 위한 정리예요. 항목을 누르면 설명이 열리고, 종목·ETF는 &quot;차트 보기&quot;로 바로 확인할 수 있어요. 투자 권유가 아니라 이해를 돕기 위한 설명이에요.</p>
                        )}
                        {tab === 'etf' && (
                            <p className="text-xs text-gray-500 leading-relaxed px-1">한국 거래소에서 원화로 사고파는 ETF 정리예요. 이름 읽는 법부터 대표 상품까지 담았어요. 투자 권유가 아니라 이해를 돕기 위한 설명이에요.</p>
                        )}
                        {(tab === 'us' ? US_TERMS : tab === 'etf' ? KR_ETF : TERMS).map((group) => (
                            <div key={group.group} className="bg-white rounded-[20px] border border-gray-100 overflow-hidden shadow-sm">
                                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                                    <p className="font-bold text-sm text-gray-700">{group.group}</p>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {group.items.map((item) => {
                                        const isOpen = openTerm === item.term;  // ← 이게 핵심
                                        return (
                                            <div key={item.term}>
                                                <button onClick={() => setOpenTerm(isOpen ? null : item.term)}
                                                    className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50 transition-colors">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-sm text-gray-800">{item.term}</span>
                                                        <span className="text-xs text-gray-400">{item.full}</span>
                                                    </div>
                                                    <span className={`text-gray-300 text-xs flex-shrink-0 ml-2 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`}>▶</span>
                                                </button>
                                                {isOpen && (
                                                    <div className="px-4 pb-4 bg-gray-50 border-t border-gray-100 pt-3 space-y-2.5">
                                                        <p className="text-sm text-gray-700 leading-relaxed">{item.desc}</p>
                                                        <div className="bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                                                            <p className="text-xs font-bold text-amber-600 mb-1">📌 예시</p>
                                                            <p className="text-xs text-amber-700 leading-relaxed">{item.ex}</p>
                                                        </div>
                                                        <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
                                                            <p className="text-xs font-bold text-blue-600 mb-1">💡 실전 활용법</p>
                                                            <p className="text-xs text-blue-700 leading-relaxed">{item.tip}</p>
                                                        </div>
                                                        <div className="bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                                                            <p className="text-xs font-bold text-red-500 mb-1">⚠️ 주의사항</p>
                                                            <p className="text-xs text-red-600 leading-relaxed">{item.caution}</p>
                                                        </div>
                                                        {item.ticker && (
                                                            <button onClick={() => router.push(`/?q=${encodeURIComponent(item.ticker)}`)}
                                                                className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-xs font-bold">📈 {item.ticker} 차트 보기</button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── 거장 명언 ── */}
                {tab === 'quotes' && (
                    <div className="space-y-4">
                        {QUOTES.map((person) => (
                            <div key={person.author} className={`rounded-[20px] border-l-4 p-4 shadow-sm ${person.cl}`}>
                                <div className="mb-3">
                                    <p className="font-bold text-gray-900 text-sm">{person.author}</p>
                                    <p className={`text-xs mt-0.5 ${person.tc}`}>{person.title}</p>
                                </div>
                                <div className="space-y-2">
                                    {person.quotes.map((q, i) => (
                                        <div key={i} className="flex gap-2 bg-white bg-opacity-60 rounded-xl px-3 py-2">
                                            <span className="text-gray-300 flex-shrink-0">&quot;</span>
                                            <p className="text-sm text-gray-700 leading-relaxed">{q}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── 역사적 사건 ── */}
                {tab === 'history' && (
                    <div className="space-y-4">
                        <div className="flex gap-2 mb-2">
                            <div className="flex items-center gap-1.5 text-xs text-red-500 bg-red-50 px-3 py-1.5 rounded-full border border-red-100">
                                <span>📉</span><span className="font-semibold">폭락 사건</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
                                <span>📈</span><span className="font-semibold">급등 사건</span>
                            </div>
                        </div>

                        {HISTORY.map((ev) => (
                            <div key={ev.year} className={`bg-white rounded-[20px] border overflow-hidden shadow-sm ${ev.type === 'crash' ? 'border-red-100' : 'border-green-100'}`}>

                                {/* 헤더 */}
                                <div className={`flex items-center gap-3 px-4 py-3 ${ev.type === 'crash' ? 'bg-red-50' : 'bg-green-50'}`}>
                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg flex-shrink-0 ${ev.type === 'crash' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'}`}>{ev.year}</span>
                                    <p className="font-bold text-sm text-gray-800 flex-1">{ev.title}</p>
                                    <span className="text-lg">{ev.type === 'crash' ? '📉' : '📈'}</span>
                                </div>

                                <div className="px-4 py-3 space-y-3">

                                    {/* 규모 */}
                                    <div className={`text-xs font-semibold px-3 py-2 rounded-xl ${ev.type === 'crash' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                                        📊 {ev.impact}
                                    </div>

                                    {/* 타임라인 */}
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 mb-2">🕐 사건 흐름</p>
                                        <div className="space-y-1.5 pl-1">
                                            {ev.timeline.map((t, i) => (
                                                <div key={i} className="flex gap-2 items-start">
                                                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${ev.type === 'crash' ? 'bg-red-300' : 'bg-green-400'}`} />
                                                    <p className="text-xs text-gray-600 leading-relaxed">{t}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* 한국 증시 영향 */}
                                    <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5">
                                        <p className="text-xs font-bold text-blue-600 mb-1">🇰🇷 한국 증시 영향</p>
                                        <p className="text-xs text-blue-700 leading-relaxed">{ev.kr_impact}</p>
                                    </div>

                                    {/* 수혜·피해 업종 */}
                                    {(ev.benefit.length > 0 || ev.damage.length > 0) && (
                                        <div className="grid grid-cols-2 gap-2">
                                            {ev.benefit.length > 0 && (
                                                <div>
                                                    <p className="text-xs font-bold text-red-500 mb-1.5">↑ 수혜</p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {ev.benefit.map(b => (
                                                            <span key={b} className="text-xs bg-red-50 text-red-600 border border-red-100 px-1.5 py-0.5 rounded-full">{b}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {ev.damage.length > 0 && (
                                                <div>
                                                    <p className="text-xs font-bold text-blue-500 mb-1.5">↓ 피해</p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {ev.damage.map(d => (
                                                            <span key={d} className="text-xs bg-blue-50 text-blue-600 border border-blue-100 px-1.5 py-0.5 rounded-full">{d}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* 교훈 */}
                                    <div className={`flex gap-2 rounded-xl px-3 py-2.5 ${ev.type === 'crash' ? 'bg-red-50' : 'bg-green-50'}`}>
                                        <span className="text-base flex-shrink-0">📖</span>
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 mb-0.5">교훈</p>
                                            <p className={`text-xs font-semibold leading-relaxed ${ev.type === 'crash' ? 'text-red-700' : 'text-green-700'}`}>{ev.lesson}</p>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}