import type { APIRoute, GetStaticPaths } from "astro";
import { getPosts } from "../../lib/posts";
import { renderOg, type OgInput } from "../../lib/og";
import { BLOG, SITE } from "../../site";

// 공유 미리보기 이미지
// - /og/home.png: 홈·이력서 등 개인 페이지
// - /og/blog.png: 블로그 목록·라벨·검색
// - /og/blog/YYYY/MM/slug.png: 글마다
export const getStaticPaths = (async () => {
    const posts = await getPosts();
    const items: { params: { slug: string }; props: OgInput & Record<string, unknown> }[] = [
        { params: { slug: "home" }, props: { title: SITE.title, kicker: SITE.description, footer: SITE.author } },
        { params: { slug: "blog" }, props: { title: BLOG.description, kicker: BLOG.title, footer: BLOG.author } },
        ...posts.map((post) => ({
            params: { slug: `blog/${post.id}` },
            props: { title: post.data.title, kicker: post.data.labels[0], footer: BLOG.title },
        })),
    ];
    return items;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
    const png = await renderOg(props as OgInput);
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
