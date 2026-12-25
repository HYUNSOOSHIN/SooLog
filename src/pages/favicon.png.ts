import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";

// 탭·검색 결과 아이콘 (96×96). favicon.svg 는 1.1MB 라 직접 내보내지 않고 빌드 때 줄인다
export async function GET() {
    const svg = readFileSync(join(process.cwd(), "public", "favicon.svg"), "utf8");
    const png = new Resvg(svg, { fitTo: { mode: "width", value: 96 } }).render().asPng();
    return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
