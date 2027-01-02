import { getPosts, postsByLabel, postUrl } from "../lib/posts";
import { TOOLS, toolUrl } from "../data/tools";
import { BLOG, SITE } from "../site";

// Search Console 에 제출할 /sitemap.xml. 글은 수정일(없으면 작성일)을 lastmod 로 넣는다
export async function GET() {
    const posts = await getPosts();
    const latest = posts[0] ? (posts[0].data.updatedDate ?? posts[0].data.pubDate) : undefined;

    const pages: { path: string; lastmod?: Date }[] = [
        { path: "/", lastmod: latest },
        { path: "/tools/" },
        ...TOOLS.map((t) => ({ path: toolUrl(t) })),
        { path: "/resume/" },
        { path: "/about/" },
        { path: "/privacy/" },
        { path: "/contact/" },
        { path: "/blog/", lastmod: latest },
        ...Array.from({ length: Math.max(0, Math.ceil(posts.length / BLOG.pageSize) - 1) }, (_, i) => ({ path: `/blog/page/${i + 2}/` })),
        ...postsByLabel(posts)
            .filter((l) => l.posts.length >= BLOG.minLabelPosts)
            .map((l) => ({ path: `/blog/label/${l.slug}/`, lastmod: l.posts[0].data.updatedDate ?? l.posts[0].data.pubDate })),
        ...posts.map((p) => ({ path: postUrl(p), lastmod: p.data.updatedDate ?? p.data.pubDate })),
    ];

    const body = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...pages.map(({ path, lastmod }) => {
            const loc = new URL(path, SITE.url).href;
            return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod.toISOString()}</lastmod>` : ""}</url>`;
        }),
        "</urlset>",
    ].join("\n");

    return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
