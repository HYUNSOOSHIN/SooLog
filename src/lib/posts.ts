import { getCollection, type CollectionEntry } from "astro:content";
import { LABELS, labelSlug } from "../site";

export type Post = CollectionEntry<"blog">;

// 글 주소 형식: YYYY/MM/slug
const ID_PATTERN = /^\d{4}\/(0[1-9]|1[0-2])\/[a-z0-9][a-z0-9_-]*$/;

/** 공개 글을 최신순으로. 개발 서버에서는 draft 도 보인다 */
export async function getPosts(): Promise<Post[]> {
    const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
    for (const post of posts) {
        if (!ID_PATTERN.test(post.id)) {
            throw new Error(`글 파일 위치가 YYYY/MM/slug 형식이 아닙니다: src/content/blog/${post.id}`);
        }
    }
    return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export function postUrl(post: Post): string {
    return `/blog/${post.id}.html`;
}

export function labelUrl(name: string): string {
    return `/blog/label/${labelSlug(name)}/`;
}

export function postsByLabel(posts: Post[]) {
    return LABELS.map((label) => ({
        ...label,
        posts: posts.filter((p) => p.data.labels.includes(label.name)),
    }));
}

/** 마감일이 지난 글인지 (한국 시간으로 마감일 다음 날 0시부터). 빌드할 때 판단한다 */
export function isClosed(post: Post, now = new Date()): boolean {
    const { deadline } = post.data;
    // deadline 은 UTC 자정으로 읽히므로 한국 날짜 기준 다음 날 0시는 15시간 뒤다
    return deadline !== undefined && now.getTime() >= deadline.getTime() + 15 * 60 * 60 * 1000;
}

/** 같은 라벨 글 중 최신 n 개 (자기 자신 제외, 마감된 글은 뒤로) */
export function relatedPosts(posts: Post[], current: Post, n = 5): Post[] {
    const same = posts.filter((p) => p.id !== current.id && p.data.labels.some((l) => current.data.labels.includes(l)));
    return [...same.filter((p) => !isClosed(p)), ...same.filter((p) => isClosed(p))].slice(0, n);
}

const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
});

export function formatDate(date: Date): string {
    return dateFormatter.format(date);
}
