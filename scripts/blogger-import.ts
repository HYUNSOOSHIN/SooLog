/**
 * Blogger 글 → src/content/blog/YYYY/MM/slug.md 변환
 *
 *   pnpm blogger:import                      # 공개 피드(blog.hyunsooshin.com)에서 가져오기
 *   pnpm blogger:import --xml <백업.xml>      # Blogger 설정 → 콘텐츠 백업 파일에서 가져오기 (임시글 포함)
 *   옵션: --force (이미 있는 파일도 덮어쓰기), --dry-run (파일을 쓰지 않고 결과만 출력)
 *
 * - 원래 주소 /YYYY/MM/slug.html 의 경로를 그대로 파일 위치로 쓴다 → /blog/YYYY/MM/slug.html
 * - 본문 안의 이전 블로그 주소(blog.hyunsooshin.com, hyunsooshin.blogspot.com)는 새 주소로 바꾼다
 * - 본문 이미지는 public/blog/images/YYYY/MM/ 로 내려받아 링크를 바꾼다
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { XMLParser } from "fast-xml-parser";
import TurndownService from "turndown";
// @ts-expect-error 타입 정의가 없는 패키지
import { gfm } from "turndown-plugin-gfm";
import { LABELS, type LabelName } from "../src/site";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT_DIR = path.join(ROOT, "src", "content", "blog");
const IMAGE_DIR = path.join(ROOT, "public", "blog", "images");
const FEED_URL = "https://blog.hyunsooshin.com/feeds/posts/default";
const OLD_HOSTS = ["blog.hyunsooshin.com", "hyunsooshin.blogspot.com"];

// Blogger 고정 페이지 → 새 주소
const PAGE_MAP: Record<string, string> = {
    "/p/about.html": "/about/",
    "/p/privacy-policy.html": "/privacy/",
    "/p/contact.html": "/contact/",
};

// 글 주소를 바꾸기 전 Blogger 자동 주소(blog-post_n)가 본문 링크에 남아 있던 것. Blogger 에서도 404 였다
export const LEGACY_POST_MAP: Record<string, string> = {
    "/2026/11/blog-post_792.html": "/2026/11/dual-income-year-end-tax-december.html",
    "/2026/11/blog-post_119.html": "/2026/11/isa-maturity-pension-transfer-december.html",
    "/2026/11/blog-post_24.html": "/2026/11/medical-expense-tax-credit-december-check.html",
    "/2026/11/blog-post_137.html": "/2026/11/yellow-umbrella-deduction-december-2026.html",
};

interface RawPost {
    title: string;
    html: string;
    published: string;
    updated: string;
    url: string; // https://blog.hyunsooshin.com/2026/12/slug.html
    categories: string[];
    draft: boolean;
}

// ---------- 입력 ----------

async function fetchFeed(): Promise<RawPost[]> {
    const posts: RawPost[] = [];
    for (let start = 1; ; start += 150) {
        const res = await fetch(`${FEED_URL}?alt=json&max-results=150&start-index=${start}`);
        if (!res.ok) throw new Error(`피드 요청 실패: ${res.status}`);
        const json = (await res.json()) as { feed: { entry?: any[] } };
        const entries = json.feed.entry ?? [];
        for (const e of entries) {
            posts.push({
                title: e.title.$t,
                html: e.content.$t,
                published: e.published.$t,
                updated: e.updated.$t,
                url: e.link.find((l: any) => l.rel === "alternate").href,
                categories: (e.category ?? []).map((c: any) => c.term),
                draft: false,
            });
        }
        if (entries.length < 150) break;
    }
    return posts;
}

async function readBackupXml(file: string): Promise<RawPost[]> {
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@", textNodeName: "#text", isArray: (name) => ["entry", "category", "link"].includes(name) });
    const doc = parser.parse(await readFile(file, "utf8"));
    const entries: any[] = doc.feed?.entry ?? [];
    const text = (v: any): string => (typeof v === "string" ? v : (v?.["#text"] ?? ""));
    const posts: RawPost[] = [];
    for (const e of entries) {
        const cats: any[] = e.category ?? [];
        // 새 백업 형식: <blogger:type>POST</blogger:type>, 옛 형식: category kind#post
        const type = text(e["blogger:type"]);
        const isPost = type ? type === "POST" : cats.some((c) => c["@scheme"] === "http://schemas.google.com/g/2005#kind" && String(c["@term"]).endsWith("#post"));
        if (!isPost) continue;
        const status = text(e["blogger:status"]);
        const draft = status ? status !== "LIVE" : text(e["app:control"]?.["app:draft"]) === "yes";
        const filename = text(e["blogger:filename"]); // 새 형식: /2026/12/slug.html
        const alt = (e.link ?? []).find((l: any) => l["@rel"] === "alternate")?.["@href"];
        const url = alt ?? (filename ? `https://blog.hyunsooshin.com${filename}` : "");
        if (!url) {
            console.warn(`주소가 없어 건너뜀 (임시글일 수 있음): ${text(e.title)}`);
            continue;
        }
        posts.push({
            title: text(e.title),
            html: text(e.content),
            published: text(e.published),
            updated: text(e.updated),
            url,
            categories: cats.filter((c) => c["@scheme"] !== "http://schemas.google.com/g/2005#kind").map((c) => String(c["@term"])),
            draft,
        });
    }
    return posts;
}

// ---------- 라벨 ----------

// 대표 라벨이 안 달린 글은 제목·키워드로 대표 라벨을 고른다 (앞에 있을수록 우선)
const LABEL_KEYWORDS: [LabelName, RegExp][] = [
    ["코인", /코인|가상자산|비트코인/],
    ["주식·ETF", /주식|ETF|RIA|손익통산/],
    ["부동산·청약", /청약|부동산|전세|종부세|종합부동산/],
    // '총급여' 같은 말이 복지 쪽 '급여'에 걸리지 않게 세금을 먼저 본다
    ["세금·연말정산", /연말정산|세액공제|소득공제|공제|원천|부가세|양도세|과세|절세|세금|개소세|유류세|홈택스|경정청구|종합소득세|신고/],
    ["정부지원·복지", /급여|수당|지원금|장려금|바우처|최저임금|실업|장기요양|산정특례|건보료|건강보험|국민연금|고용보험|장학|등록금|아동|복지|기초|차상위/],
    ["금융·카드·대출", /대출|카드|예금|적금|금고|계좌|보험|IRP|연금저축|ISA|노란우산/],
];

function splitLabels(categories: string[], title: string): { labels: LabelName[]; tags: string[]; inferred: boolean } {
    const names = LABELS.map((l) => l.name as string);
    const labels = categories.filter((c) => names.includes(c)) as LabelName[];
    const tags = categories.filter((c) => !names.includes(c));
    if (labels.length > 0) return { labels, tags, inferred: false };
    const haystack = [title, ...tags].join(" ");
    const hit = LABEL_KEYWORDS.find(([, re]) => re.test(haystack));
    return { labels: [hit ? hit[0] : "세금·연말정산"], tags, inferred: true };
}

// ---------- 본문 ----------

function rewriteLinks(html: string): string {
    return html.replace(/href="([^"]+)"/g, (whole, href: string) => {
        let url: URL;
        try {
            url = new URL(href, "https://blog.hyunsooshin.com");
        } catch {
            return whole;
        }
        const isOld = OLD_HOSTS.includes(url.hostname) || href.startsWith("/");
        if (!isOld) return whole;
        const p = LEGACY_POST_MAP[url.pathname] ?? url.pathname;
        if (PAGE_MAP[p]) return `href="${PAGE_MAP[p]}"`;
        if (/^\/\d{4}\/\d{2}\/[^/]+\.html$/.test(p)) return `href="/blog${p}${url.hash}"`;
        if (p.startsWith("/search/label/")) return `href="/blog/"`;
        if (p === "/" || p === "") return `href="/blog/"`;
        return whole;
    });
}

async function localizeImages(html: string, id: string, dryRun: boolean): Promise<string> {
    const srcs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    let n = 0;
    for (const src of new Set(srcs)) {
        if (!/^https?:\/\//.test(src)) continue;
        n += 1;
        const ext = (path.extname(new URL(src).pathname).match(/^\.(png|jpe?g|gif|webp|svg)$/i)?.[0] ?? ".jpg").toLowerCase();
        const rel = `${id}-${n}${ext}`; // 2026/12/slug-1.png
        const publicPath = `/blog/images/${rel}`;
        if (!dryRun) {
            const res = await fetch(src);
            if (!res.ok) {
                console.warn(`이미지 받기 실패 (${res.status}), 원래 주소 유지: ${src}`);
                continue;
            }
            const file = path.join(IMAGE_DIR, ...rel.split("/"));
            await mkdir(path.dirname(file), { recursive: true });
            await writeFile(file, Buffer.from(await res.arrayBuffer()));
        }
        html = html.split(`"${src}"`).join(`"${publicPath}"`);
    }
    // Blogger 가 이미지를 감싸는 원본 링크(a href=원본 이미지)는 로컬 이미지로 바꾼 뒤 의미가 없으므로 벗긴다
    return html.replace(/<a[^>]+href="https?:\/\/blogger\.googleusercontent\.com[^"]*"[^>]*>(\s*<img[^>]*>\s*)<\/a>/g, "$1");
}

function createTurndown(): TurndownService {
    const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced", emDelimiter: "*", strongDelimiter: "**" });
    td.use(gfm);
    td.keep(["small", "sup", "sub"]);
    // 표 칸 안의 줄바꿈은 마크다운 표를 깨므로 <br> 로 남긴다
    td.addRule("tableCellBreak", {
        filter: (node) => node.nodeName === "BR" && !!node.parentNode && ["TD", "TH"].includes(node.parentNode.nodeName),
        replacement: () => "<br>",
    });
    return td;
}

function makeDescription(html: string): string {
    const firstPara = html.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? html;
    const text = firstPara
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/\s+/g, " ")
        .trim();
    if (text.length <= 150) return text;
    // 150자 안에서 마지막 문장 끝(. ? !)에서 자른다. 없으면 147자 + …
    const cut = text.slice(0, 150);
    const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("다."), cut.lastIndexOf("요."), cut.lastIndexOf("? "));
    if (end >= 60) return cut.slice(0, end + (cut[end] === "." ? 1 : 2)).trim();
    return `${text.slice(0, 147).trim()}…`;
}

const yamlString = (s: string) => JSON.stringify(s); // JSON 문자열은 YAML 에서도 유효하다

// ---------- 실행 ----------

async function exists(file: string) {
    try {
        await access(file);
        return true;
    } catch {
        return false;
    }
}

async function main() {
    const args = process.argv.slice(2);
    const xmlIndex = args.indexOf("--xml");
    const xmlFile = xmlIndex >= 0 ? args[xmlIndex + 1] : undefined;
    const force = args.includes("--force");
    const dryRun = args.includes("--dry-run");

    const raw = xmlFile ? await readBackupXml(path.resolve(xmlFile)) : await fetchFeed();
    console.log(`${xmlFile ? "백업 XML" : "공개 피드"}에서 글 ${raw.length}개를 읽었습니다.`);

    const td = createTurndown();
    let written = 0;
    let skipped = 0;
    const inferredList: string[] = [];

    for (const post of raw) {
        const m = new URL(post.url).pathname.match(/^\/(\d{4})\/(\d{2})\/([^/]+)\.html$/);
        if (!m) {
            console.warn(`Blogger 글 주소 형식이 아니어서 건너뜀: ${post.url}`);
            continue;
        }
        const id = `${m[1]}/${m[2]}/${m[3]}`;
        const file = path.join(CONTENT_DIR, m[1], m[2], `${m[3]}.md`);
        if (!force && (await exists(file))) {
            skipped += 1;
            continue;
        }

        const { labels, tags, inferred } = splitLabels(post.categories, post.title);
        if (inferred) inferredList.push(`${labels[0]}  ←  ${post.title}`);

        let html = rewriteLinks(post.html);
        html = await localizeImages(html, id, dryRun);
        // turndown 은 목록 기호 뒤에 공백을 여러 칸 넣으므로 한 칸으로 줄인다
        const body = td
            .turndown(html)
            .replace(/^(\s*)(-|\d+\.)\s+/gm, "$1$2 ")
            .trim();
        const published = new Date(post.published);
        const updated = new Date(post.updated);
        // 발행 후 하루 이상 지나 고친 경우만 수정일로 남긴다
        const showUpdated = updated.getTime() - published.getTime() > 24 * 60 * 60 * 1000;

        const frontmatter = [
            "---",
            `title: ${yamlString(post.title)}`,
            `description: ${yamlString(makeDescription(post.html))}`,
            `pubDate: ${published.toISOString()}`,
            ...(showUpdated ? [`updatedDate: ${updated.toISOString()}`] : []),
            `labels: [${labels.map(yamlString).join(", ")}]`,
            `tags: [${tags.map(yamlString).join(", ")}]`,
            ...(post.draft ? ["draft: true"] : []),
            "---",
        ].join("\n");

        if (!dryRun) {
            await mkdir(path.dirname(file), { recursive: true });
            await writeFile(file, `${frontmatter}\n\n${body}\n`, "utf8");
        }
        written += 1;
    }

    console.log(`${dryRun ? "(dry-run) " : ""}새로 쓴 글 ${written}개, 이미 있어 건너뛴 글 ${skipped}개`);
    if (inferredList.length > 0) {
        console.log(`\n대표 라벨이 없어 키워드로 고른 글 ${inferredList.length}개 (틀리면 파일의 labels 를 고친다):`);
        for (const line of inferredList) console.log(`  ${line}`);
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
