import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

// 공유 미리보기(OG) 이미지 1200×630. 빌드 때 글마다 한 장씩 만든다
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const root = process.cwd();
const font = (file: string) => readFileSync(join(root, "public", "fonts", file));
const fonts = [
    { name: "Gmarket", data: font("GmarketSansTTFMedium.ttf"), weight: 500 as const, style: "normal" as const },
    { name: "Gmarket", data: font("GmarketSansTTFBold.ttf"), weight: 700 as const, style: "normal" as const },
];
const profile = `data:image/jpeg;base64,${readFileSync(join(root, "public", "images", "hyunsoo.jpg")).toString("base64")}`;

const PRIMARY = "#6c5ce7";
const TEXT = "#222222";
const SOFT = "#f6f5fd";

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
    type,
    props: { style, children, ...extra },
});

export interface OgInput {
    /** 큰 제목 */
    title: string;
    /** 제목 위 작은 표시 (라벨 등) */
    kicker?: string;
    /** 아래 왼쪽 이름 */
    footer: string;
}

export async function renderOg({ title, kicker, footer }: OgInput): Promise<Buffer> {
    const titleSize = title.length > 48 ? 54 : title.length > 30 ? 62 : 72;
    const tree = h(
        "div",
        {
            width: OG_WIDTH,
            height: OG_HEIGHT,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            padding: "72px 80px 0",
            background: SOFT,
            fontFamily: "Gmarket",
        },
        [
            h("div", { display: "flex", flexDirection: "column", width: OG_WIDTH - 160 }, [
                kicker
                    ? h(
                          "div",
                          {
                              display: "flex",
                              alignSelf: "flex-start",
                              marginBottom: 28,
                              padding: "10px 22px",
                              borderRadius: 999,
                              background: "#ffffff",
                              color: PRIMARY,
                              fontSize: 28,
                              fontWeight: 500,
                          },
                          kicker,
                      )
                    : h("div", { display: "flex" }),
                h("div", { display: "flex", flexWrap: "wrap", width: OG_WIDTH - 160, color: TEXT, fontSize: titleSize, fontWeight: 700, lineHeight: 1.3, wordBreak: "keep-all" }, title),
            ]),
            h("div", { position: "absolute", left: 80, top: OG_HEIGHT - 140, width: OG_WIDTH - 160, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between" }, [
                h("div", { display: "flex", alignItems: "center" }, [
                    h("img", { width: 72, height: 72, borderRadius: 999, border: `3px solid ${PRIMARY}`, marginRight: 20 }, undefined, { src: profile, width: 72, height: 72 }),
                    h("div", { display: "flex", color: TEXT, fontSize: 30, fontWeight: 500 }, footer),
                ]),
                h("div", { display: "flex", color: PRIMARY, fontSize: 28, fontWeight: 700 }, "hyunsooshin.com"),
            ]),
        ],
    );

    const svg = await satori(tree as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts });
    return new Resvg(svg, { fitTo: { mode: "width", value: OG_WIDTH } }).render().asPng();
}
