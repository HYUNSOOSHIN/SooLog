import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts, postUrl } from "../lib/posts";
import { BLOG, SITE } from "../site";

export async function GET(context: APIContext) {
    const posts = await getPosts();
    return rss({
        title: BLOG.title,
        description: BLOG.description,
        site: context.site ?? SITE.url,
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: postUrl(post),
            categories: [...post.data.labels, ...post.data.tags],
        })),
        customData: "<language>ko-kr</language>",
    });
}
