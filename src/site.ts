// 사이트 전체에서 쓰는 고정 값. 바꿀 일이 생기면 여기만 고친다.

export const SITE = {
    // 대표 주소는 www (루트 hyunsooshin.com 은 www 로 301)
    url: "https://www.hyunsooshin.com",
    title: "HYUNSOOSHIN",
    description: "안녕하세요. 신현수입니다.",
    author: "신현수",
    email: "shs0655@gmail.com",
    github: "https://github.com/HYUNSOOSHIN",
    image: "/images/hyunsoo.jpg",
} as const;

export const BLOG = {
    title: "어금니금니의 돈 공부",
    author: "어금니금니",
    description: "몰라서 못 받은 지원금, 몰라서 더 낸 세금이 아까워서 쓰는 생활 돈 정보 블로그",
    // 애드센스 광고는 /blog 아래에만 넣는다
    adsenseClient: "ca-pub-5441820491374311",
    pageSize: 20,
} as const;

// 대표 라벨 6개. 글 프론트매터 labels 에는 name 을 쓰고, 주소에는 slug 를 쓴다
export const LABELS = [
    { name: "정부지원·복지", slug: "welfare" },
    { name: "세금·연말정산", slug: "tax" },
    { name: "금융·카드·대출", slug: "finance" },
    { name: "주식·ETF", slug: "stock" },
    { name: "코인", slug: "crypto" },
    { name: "부동산·청약", slug: "real-estate" },
] as const;

export type LabelName = (typeof LABELS)[number]["name"];

export const LABEL_NAMES = LABELS.map((l) => l.name) as [LabelName, ...LabelName[]];

export function labelSlug(name: string): string {
    const found = LABELS.find((l) => l.name === name);
    if (!found) throw new Error(`알 수 없는 라벨: ${name}`);
    return found.slug;
}
