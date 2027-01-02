// 사이트 전체에서 쓰는 고정 값. 바꿀 일이 생기면 여기만 고친다.

export const SITE = {
    // 대표 주소는 www (루트 hyunsooshin.com 은 www 로 301)
    url: "https://www.hyunsooshin.com",
    title: "HYUNSOOSHIN",
    description: "안녕하세요. 신현수입니다.",
    author: "신현수",
    email: "shs0655@gmail.com",
    github: "https://github.com/HYUNSOOSHIN",
    // 기본 공유 미리보기 이미지 (1200×630, src/pages/og 에서 생성)
    image: "/og/home.png",
    // 검색엔진 소유 확인 HTML 태그의 content 값. 비우면 태그를 넣지 않는다
    // 구글은 도메인 속성(DNS TXT)으로 확인하면 필요 없다. 네이버 서치어드바이저는 HTML 태그 방식 값을 넣는다
    verification: {
        google: "",
        naver: "5539af620df65fdc0798b833fa2c66a62ce6816f",
    },
    // 구글 애널리틱스 측정 ID (속성 hyunsooshin.com > 웹 스트림 https://www.hyunsooshin.com). 비우면 넣지 않는다
    analyticsId: "G-NDRS1RNWCR",
} as const;

export const BLOG = {
    title: "어금니금니의 돈 공부",
    author: "어금니금니",
    description: "몰라서 못 받은 지원금, 몰라서 더 낸 세금이 아까워서 쓰는 생활 돈 정보 블로그",
    // 애드센스 광고는 /blog 아래에만 넣는다 (계정 확인용 meta 태그는 모든 페이지에)
    adsenseClient: "ca-pub-5441820491374311",
    // 직접 배치하는 광고 단위 ID (애드센스 > 광고 > 광고 단위별 에서 만든 data-ad-slot 숫자)
    // 비어 있으면 그 자리에 아무것도 넣지 않는다. 자동 광고만 쓸 때는 모두 비워 둔다
    adSlots: {
        /** 글 도입부 뒤, 첫 소제목 앞 (인아티클) */
        postIntro: "",
        /** 글 중간 소제목 앞 (인아티클, 소제목 4개 이상인 글만) */
        postMiddle: "",
        /** 글 본문 끝, 이전·다음 글 앞 (디스플레이) */
        postEnd: "",
        /** 글 목록 5번째 글 뒤 (디스플레이) */
        listInFeed: "",
    },
    pageSize: 20,
    // 글이 이보다 적은 라벨 화면은 검색에 넣지 않는다 (내용이 거의 없는 목록)
    minLabelPosts: 3,
} as const;

// 대표 라벨 6개. 글 프론트매터 labels 에는 name 을 쓰고, 주소에는 slug 를 쓴다. description 은 라벨 목록의 검색 설명
export const LABELS = [
    { name: "정부지원·복지", slug: "welfare", description: "정부 지원금·바우처·연금·실업급여를 누가, 얼마나, 언제까지 신청하는지 공식 자료로 확인해 정리한 글 모음입니다." },
    { name: "세금·연말정산", slug: "tax", description: "연말정산 공제와 부가세·종합소득세를 연봉·매출별 계산 예시로 풀어, 더 낸 세금을 줄이는 방법을 정리한 글 모음입니다." },
    { name: "금융·카드·대출", slug: "finance", description: "적금·예탁금·대출·통장 제도가 바뀔 때 내 돈이 얼마나 달라지는지 조건과 금액으로 정리한 글 모음입니다." },
    { name: "주식·ETF", slug: "stock", description: "배당락일과 해외주식 양도세처럼 주식 투자에 필요한 일정과 세금을 계산 예시와 함께 정리한 글 모음입니다." },
    { name: "코인", slug: "crypto", description: "코인 과세 시기와 수익별 세금 계산처럼 가상자산 투자자가 알아 둘 제도를 정리한 글 모음입니다." },
    { name: "부동산·청약", slug: "real-estate", description: "토지거래허가구역처럼 집을 사고팔 때 알아야 할 규제와 순서, 대출 한도를 정리한 글 모음입니다." },
] as const;

export type LabelName = (typeof LABELS)[number]["name"];

export const LABEL_NAMES = LABELS.map((l) => l.name) as [LabelName, ...LabelName[]];

export function labelSlug(name: string): string {
    const found = LABELS.find((l) => l.name === name);
    if (!found) throw new Error(`알 수 없는 라벨: ${name}`);
    return found.slug;
}
