# SOOLOG

개인 사이트 겸 생활 돈 정보 블로그 「어금니금니의 돈 공부」 — https://www.hyunsooshin.com

| 주소 | 내용 |
| --- | --- |
| `/` | 소개 + 최신 블로그 글 |
| `/resume/` | 이력서 |
| `/blog/` | 블로그 목록 (라벨별: `/blog/label/<slug>/`) |
| `/blog/YYYY/MM/slug.html` | 블로그 글 |
| `/tools/` | 생활 돈 계산기 |
| `/about/` `/privacy/` `/contact/` | 소개 · 개인정보처리방침 · 문의 |
| `/rss.xml` `/sitemap.xml` `/robots.txt` `/ads.txt` | 피드 · 사이트맵 · 검색엔진 · 애드센스 |

## 개발

```sh
pnpm install
pnpm dev        # http://localhost:8080
pnpm build      # dist/ 에 정적 사이트 생성 + 글 검색 색인(dist/pagefind)
pnpm check      # 타입 점검
```

- 글 검색(`/blog/search/`)은 빌드 때 [Pagefind](https://pagefind.app) 가 만든 색인을 브라우저에서 읽는다. `pnpm dev` 에서는 색인이 없어 검색이 안 되니 `pnpm build && pnpm preview` 로 확인한다
- 공유 미리보기 이미지(1200×630)는 `src/pages/og` 가 빌드 때 글마다 만든다 (`/og/blog/YYYY/MM/slug.png`)
- 네이버 서치어드바이저 등 소유 확인 태그 값은 `src/site.ts` 의 `SITE.verification` 에 넣는다

배포는 Vercel 이 `master` push 를 보고 자동으로 한다. 리디렉션(루트 → www, `blog.hyunsooshin.com/*` → `www.hyunsooshin.com/blog/*`, 옛 글 주소 → 새 글 주소)은 `vercel.json` 에 있다.

## 블로그 글 쓰기

글 하나는 마크다운 파일 하나다. **파일 위치가 곧 주소**다.

```
src/content/blog/2027/01/year-end-tax-guide.md  →  /blog/2027/01/year-end-tax-guide.html
```

- 파일 이름(slug)은 영문 소문자·숫자·`-` 만 쓴다
- 폴더 `YYYY/MM` 은 발행 연·월
- 한번 발행한 글은 파일을 옮기거나 이름을 바꾸지 않는다 (주소가 바뀐다)

프론트매터:

```yaml
---
title: "글 제목"
description: "검색 결과에 나오는 설명, 150자 이내"
pubDate: 2027-01-05T09:00:00+09:00
updatedDate: 2027-01-10T09:00:00+09:00 # 고쳤을 때만
labels: ["세금·연말정산"] # 대표 라벨 1개 이상 (아래 6개 중)
tags: ["연말정산", "의료비 세액공제"] # 자유 키워드
draft: false # true 면 빌드에서 빠진다 (개발 서버에서는 보인다)
---
```

대표 라벨: `정부지원·복지` · `세금·연말정산` · `금융·카드·대출` · `주식·ETF` · `코인` · `부동산·청약` (`src/site.ts`)

이미지는 `public/blog/images/YYYY/MM/` 에 두고 `![설명](/blog/images/2027/01/slug-1.png)` 로 쓴다.

마감이 있는 글은 `deadline: 2027-01-08` 과 `deadlineName: "○○ 신청"` 을 넣으면, 날짜가 지난 뒤 첫 빌드부터 글 위와 목록에 마감 표시가 붙는다.

## 계산기

- 계산식은 `src/lib/calc.ts`, 입력 칸·설명·근거·연결할 글은 `src/data/tools.ts`. 세율·한도가 바뀌면 둘을 함께 고치고 `pnpm test` 를 돌린다
- 본문에 출처 링크가 없는 예전 글의 "공식 안내에서 확인하기" 는 `src/data/official-links.ts` 에서 관리한다

### 계산기 같은 컴포넌트 넣기

확장자를 `.mdx` 로 하면 React 컴포넌트를 글 안에 넣을 수 있다. 컴포넌트는 `src/components/calculators/` 에 만들고, 브라우저에서 동작해야 하므로 `client:visible` 을 붙인다.

```mdx
import Calculator from "../../../../components/calculators/Calculator.tsx";

<Calculator client:visible />
```

## 광고

- 애드센스 스크립트는 `src/layouts/BlogLayout.astro` 에만 있다 (홈·이력서·소개에는 광고 없음). 계정 확인용 `<meta name="google-adsense-account">` 는 모든 페이지에 있다
- `public/ads.txt` 는 내용을 바꾸지 않는다
- 직접 배치 광고 자리는 4곳이고, `src/site.ts` 의 `BLOG.adSlots` 에 광고 단위 ID 를 넣은 자리만 켜진다 (비어 있으면 아무것도 안 그림)

| 자리 | 키 | 형식 | 조건 |
|---|---|---|---|
| 글 도입부 뒤, 첫 소제목 앞 | `postIntro` | 인아티클 | 소제목이 있을 때 |
| 글 가운데 소제목 앞 | `postMiddle` | 인아티클 | 소제목 4개 이상 |
| 본문 끝, 이전·다음 글 앞 | `postEnd` | 디스플레이 | 항상 |
| 글 목록 5번째 글 뒤 | `listInFeed` | 디스플레이 | 블로그 목록·라벨 화면, 글 6개 이상 |

광고가 채워지지 않으면 칸째 숨긴다. 메뉴·버튼 바로 옆, 첫 화면 맨 위, 홈에는 넣지 않는다(실수 클릭·사용자 경험).
