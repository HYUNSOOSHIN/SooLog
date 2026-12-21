// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";

export default defineConfig({
    site: "https://www.hyunsooshin.com",
    // 'preserve': [...slug].astro 의 글은 /blog/2026/12/slug.html 파일로,
    // index.astro 페이지는 /resume/index.html 처럼 폴더로 나온다 (Blogger 주소 유지)
    build: {
        format: "preserve",
    },
    integrations: [react(), mdx()],
    markdown: {
        smartypants: false,
    },
});
