import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts, postUrl } from "../lib/posts";
import { BLOG, SITE } from "../site";

// 네이버가 RSS 에 본문 전체를 권장한다. 다만 너무 크면 제출이 제한되므로 최신 글에만 넣고 나머지는 요약만 둔다
const FULL_CONTENT_COUNT = 20;

export async function GET(context: APIContext) {
    const posts = await getPosts();
    return rss({
        title: BLOG.title,
        description: BLOG.description,
        site: context.site ?? SITE.url,
        items: posts.map((post, i) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: postUrl(post),
            // 리더에서 열어도 링크가 맞도록 사이트 안 주소를 전체 주소로 바꾼다
            content: i < FULL_CONTENT_COUNT ? post.rendered?.html.replaceAll('href="/', `href="${SITE.url}/`) : undefined,
            categories: [...post.data.labels, ...post.data.tags],
        })),
        customData: "<language>ko-kr</language>",
    });
}
