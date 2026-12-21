// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import { singleTildeIsText } from "./src/lib/single-tilde.mjs";

export default defineConfig({
    site: "https://www.hyunsooshin.com",
    // 'preserve': [...slug].astro 의 글은 /blog/2026/12/slug.html 파일로,
    // index.astro 페이지는 /resume/index.html 처럼 폴더로 나온다 (기존 글 주소 유지)
    build: {
        format: "preserve",
    },
    integrations: [react(), mdx()],
    markdown: {
        processor: satteri({
            features: { smartPunctuation: false },
            // "1~9월 … 10~12월"처럼 물결표 하나로 쓴 범위가 취소선으로 바뀌지 않게, 취소선은 ~~두 개~~ 일 때만
            mdastPlugins: [singleTildeIsText],
        }),
    },
});
