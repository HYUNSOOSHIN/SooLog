import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { LABEL_NAMES } from "./site";

// 글 파일 위치가 곧 주소다: src/content/blog/2026/12/slug.md → /blog/2026/12/slug.html
const blog = defineCollection({
    loader: glob({
        pattern: "**/*.{md,mdx}",
        base: "./src/content/blog",
        // 기본 id 는 슬러그로 바꿔 버리므로, 기존 글 주소를 그대로 지키려고 경로를 그대로 쓴다
        generateId: ({ entry }) => entry.replace(/\.mdx?$/, ""),
    }),
    schema: z.object({
        title: z.string(),
        // 검색 결과에 나오는 메타 설명. 150자 이내
        description: z.string().max(150),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        // 신청·적용 마감일(한국 날짜)과 무엇의 마감인지. 지나면 글 위와 목록에 '마감' 표시가 붙는다
        deadline: z.coerce.date().optional(),
        deadlineName: z.string().optional(),
        // 대표 라벨(site.ts 의 LABELS) 1개 이상
        labels: z.array(z.enum(LABEL_NAMES)).min(1),
        // 대표 라벨 밖의 자유 키워드
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
