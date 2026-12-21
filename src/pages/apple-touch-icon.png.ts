import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";

// 아이폰 홈 화면 아이콘 (180×180). favicon.svg 에서 빌드 때 만든다
export async function GET() {
    const svg = readFileSync(join(process.cwd(), "public", "favicon.svg"), "utf8");
    const png = new Resvg(svg, { fitTo: { mode: "width", value: 180 } }).render().asPng();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
