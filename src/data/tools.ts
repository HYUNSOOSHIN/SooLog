import type { CalculatorId, Values } from "../lib/calc";
import type { OfficialLink } from "./official-links";

// 계산기 화면의 입력 칸·설명. 계산식은 src/lib/calc.ts
export interface Field {
    key: string;
    label: string;
    /** money: 만 원 단위로 입력받아 원으로 바꾼다, number: 그대로, select: 고르기 */
    type: "money" | "number" | "select";
    value: number;
    max?: number;
    hint?: string;
    options?: { label: string; value: number }[];
}

export interface Tool {
    id: CalculatorId;
    slug: string;
    title: string;
    description: string;
    summary: string;
    fields: Field[];
    /** 계산 방법 (순서대로) */
    method: string[];
    /** 자주 찾는 경우를 미리 계산한 표 */
    examples: { caption: string; label: string; cases: { label: string; values: Values }[] };
    cautions: string[];
    sources: OfficialLink[];
    posts: string[];
}

const law = (name: string, article: string, title: string): OfficialLink => ({ name: `${name} ${article} (${title})`, url: `https://www.law.go.kr/법령/${name}/${article}` });
const YEAR = (label: string): Field => ({
    key: "year",
    label,
    type: "select",
    value: 2026,
    options: [
        { label: "2026년 (이번 연말정산)", value: 2026 },
        { label: "2027년", value: 2027 },
    ],
});
const YOUNG: Field = {
    key: "young",
    label: "청년 근로자인가요?",
    type: "select",
    value: 0,
    hint: "나이 기준은 시행령에서 정합니다. 2027년분에만 영향을 줘요.",
    options: [
        { label: "아니요", value: 0 },
        { label: "네", value: 1 },
    ],
};
const SALARY: Field = { key: "salary", label: "총급여 (1년)", type: "money", value: 4000, max: 100000, hint: "비과세 수당을 뺀 연봉" };
const won = (n: number) => n * 10_000;

export const TOOLS: Tool[] = [
    {
        id: "insurance",
        slug: "social-insurance",
        title: "2027 4대보험 계산기",
        description: "월급을 넣으면 2027년 국민연금·건강보험·장기요양·고용보험 본인 부담액과 2026년보다 늘어난 금액을 계산합니다.",
        summary: "월급에서 보험료가 얼마나 빠지고, 작년보다 얼마나 늘었는지",
        fields: [{ key: "pay", label: "월급 (세전)", type: "money", value: 300, max: 100000, hint: "식대 같은 비과세 수당은 빼고" }],
        method: [
            "국민연금은 월급의 5%입니다. 월급이 659만 원을 넘으면 659만 원, 41만 원보다 적으면 41만 원으로 계산해요(2027년 6월까지의 기준).",
            "건강보험은 월급의 3.595%로 2026년과 같습니다.",
            "장기요양보험은 월급의 0.4997%입니다. 2026년에는 0.4724%였어요.",
            "고용보험은 현행 0.9%를 넣었습니다. 2027년 인상안은 확정이 확인되지 않아 반영하지 않았어요.",
        ],
        examples: { caption: "월급별 2027년 본인 부담액", label: "월급", cases: [200, 250, 300, 400, 500, 700].map((n) => ({ label: `${n}만 원`, values: { pay: won(n) } })) },
        cautions: [
            "공단이 끝자리를 처리하는 방식 때문에 실제 고지액과 몇 원에서 몇십 원 차이가 날 수 있습니다.",
            "소득세와 지방소득세는 넣지 않았으니 통장에 들어오는 금액은 이보다 적어요.",
            "산재보험은 회사가 전액 부담하므로 빠져 있습니다.",
        ],
        sources: [{ name: "국민연금공단 보험료 안내", url: "https://www.nps.or.kr/pnsinfo/ntpsklg/getOHAF0038M0.do" }, { name: "보건복지부 장기요양보험료율 발표", url: "https://mohw.go.kr/board.es?act=view&bid=0027&list_no=1493144&mid=a10503010100&nPage=1" }],
        posts: ["2026/12/2027-social-insurance-rates-paycheck", "2026/12/minimum-wage-2027-monthly-pay-check", "2026/12/withholding-rate-80-120-percent-january-2027"],
    },
    {
        id: "rent",
        slug: "rent-tax-credit",
        title: "월세 세액공제 계산기",
        description: "월세와 총급여를 넣으면 연말정산 월세 세액공제액을 계산합니다. 2027년 한도 1,400만 원과 청년 17% 공제율도 비교할 수 있어요.",
        summary: "2026년과 2027년에 낸 월세로 세금이 얼마나 줄어드는지",
        fields: [
            { key: "monthly", label: "월세 (한 달)", type: "money", value: 60, max: 10000, hint: "관리비는 빼고" },
            { key: "months", label: "월세를 낸 달 수", type: "number", value: 12, max: 12 },
            SALARY,
            YEAR("월세를 낸 해"),
            YOUNG,
        ],
        method: [
            "1년 동안 낸 월세를 더합니다. 2026년분은 1,000만 원, 2027년분은 1,400만 원까지만 인정해요.",
            "총급여 5,500만 원 이하는 17%, 8,000만 원 이하는 15%를 곱합니다.",
            "청년 근로자가 2027~2029년에 낸 월세는 총급여 5,500만 원을 넘어도 17%입니다.",
        ],
        examples: {
            caption: "총급여 4,000만 원일 때 2026년분 공제액",
            label: "월세",
            cases: [40, 50, 60, 70, 80, 100].map((n) => ({ label: `${n}만 원`, values: { monthly: won(n), months: 12, salary: won(4000), year: 2026, young: 0 } })),
        },
        cautions: [
            "무주택 세대의 세대주인지, 등본 주소와 계약서 주소가 같은지 같은 요건은 따로 확인해야 합니다.",
            "세액공제는 낼 세금(결정세액) 안에서만 빠집니다. 결정세액이 더 적으면 그만큼만 줄어들어요.",
            "근로소득 말고 다른 소득이 있다면 종합소득금액 기준(4,500만 원·7,000만 원)도 함께 봅니다.",
        ],
        sources: [law("조세특례제한법", "제95조의2", "월세액에 대한 세액공제"), { name: "국세청 월세액 세액공제 안내", url: "https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=239025" }],
        posts: ["2026/12/monthly-rent-tax-credit-2026", "2026/11/jeonse-loan-income-deduction-december", "2027/01/year-end-tax-refund-check-2027"],
    },
    {
        id: "pension",
        slug: "pension-irp-tax-credit",
        title: "연금저축·IRP 세액공제 계산기",
        description: "연금저축과 IRP에 넣은 금액, 총급여를 넣으면 세액공제로 줄어드는 세금과 남은 한도를 계산합니다.",
        summary: "지금까지 넣은 돈으로 받는 공제와 900만 원까지 남은 한도",
        fields: [
            { key: "savings", label: "연금저축에 넣은 돈 (1년)", type: "money", value: 240, max: 1800 },
            { key: "irp", label: "IRP에 넣은 돈 (1년)", type: "money", value: 0, max: 1800, hint: "회사가 넣어 준 부담금은 빼고" },
            SALARY,
            YEAR("돈을 넣은 해"),
            YOUNG,
        ],
        method: [
            "연금저축은 600만 원까지, IRP를 합쳐 900만 원까지만 공제 대상으로 잡습니다.",
            "총급여 5,500만 원 이하는 16.5%, 그보다 많으면 13.2%를 곱합니다(지방소득세 포함).",
            "청년이 2027년부터 IRP에 넣는 돈은 총급여와 관계없이 16.5%입니다. 연금저축에는 적용되지 않아요.",
        ],
        examples: {
            caption: "총급여 4,000만 원일 때 납입액별 공제액",
            label: "연금저축 + IRP",
            cases: [
                [120, 0],
                [300, 0],
                [600, 0],
                [600, 150],
                [600, 300],
            ].map(([a, b]) => ({ label: `${a}만 + ${b}만 원`, values: { savings: won(a), irp: won(b), salary: won(4000), year: 2026, young: 0 } })),
        },
        cautions: [
            "55세 전에 해지하면 공제받은 원금과 수익에 16.5% 세금이 붙습니다. 13.2%로 공제받았다면 손해예요.",
            "낼 세금(결정세액)이 공제액보다 적으면 그만큼만 줄어듭니다.",
            "ISA 만기 자금을 옮겨 늘어나는 한도(최대 300만 원)는 계산에 넣지 않았습니다.",
        ],
        sources: [law("소득세법", "제59조의3", "연금계좌세액공제")],
        posts: ["2026/12/pension-savings-irp-tax-credit-year-end", "2026/12/youth-irp-tax-credit-15-percent-2027", "2026/11/isa-maturity-pension-transfer-december"],
    },
    {
        id: "card",
        slug: "card-deduction",
        title: "신용카드 소득공제 계산기",
        description: "총급여와 신용카드·체크카드 사용액, 자녀 수를 넣으면 2026년 귀속 카드 소득공제액과 남은 한도를 계산합니다.",
        summary: "25% 문턱을 넘었는지, 한도까지 얼마나 남았는지",
        fields: [
            SALARY,
            { key: "credit", label: "신용카드 사용액 (1년)", type: "money", value: 1200, max: 100000 },
            { key: "check", label: "체크카드·현금영수증 (1년)", type: "money", value: 600, max: 100000 },
            {
                key: "kids",
                label: "기본공제 대상 자녀",
                type: "select",
                value: 0,
                options: [
                    { label: "없음", value: 0 },
                    { label: "1명", value: 1 },
                    { label: "2명 이상", value: 2 },
                ],
            },
        ],
        method: [
            "총급여의 25%를 문턱으로 잡고, 공제율이 낮은 신용카드 사용액에서 먼저 뺍니다.",
            "문턱을 넘은 금액에 신용카드 15%, 체크카드·현금영수증 30%를 곱합니다.",
            "기본 한도는 총급여 7,000만 원 이하 300만 원, 초과 250만 원입니다. 자녀 1명당 50만 원(7,000만 원 초과는 25만 원)씩 두 명까지 늘어나요.",
        ],
        examples: {
            caption: "총급여 4,000만 원, 자녀 없이 신용카드 1,000만 원을 쓴 뒤 체크카드를 더 썼을 때",
            label: "체크카드 사용액",
            cases: [0, 200, 400, 600, 800, 1000].map((n) => ({ label: `${n}만 원`, values: { salary: won(4000), credit: won(1000), check: won(n), kids: 0 } })),
        },
        cautions: [
            "전통시장·대중교통·도서·공연·체육시설 사용분은 공제율과 추가 한도가 달라 이 계산에서 뺐습니다.",
            "세금·공과금, 아파트 관리비, 해외 사용액, 새 차 구입비처럼 공제되지 않는 금액은 빼고 입력하세요.",
            "소득공제액은 돌려받는 돈이 아닙니다. 세율을 곱한 만큼 세금이 줄어요.",
        ],
        sources: [law("조세특례제한법", "제126조의2", "신용카드 등 사용금액에 대한 소득공제")],
        posts: ["2026/12/credit-card-deduction-child-limit-2026", "2026/12/public-transit-card-deduction-2027-change", "2026/11/dual-income-year-end-tax-december"],
    },
    {
        id: "medical",
        slug: "medical-tax-credit",
        title: "의료비 세액공제 계산기",
        description: "총급여와 1년 의료비, 실손보험금을 넣으면 의료비 세액공제로 줄어드는 세금과 3% 문턱까지 남은 금액을 계산합니다.",
        summary: "병원비가 3% 문턱을 넘었는지, 넘었다면 얼마나 줄어드는지",
        fields: [
            SALARY,
            { key: "own", label: "본인·6세 이하·65세 이상·장애인 의료비", type: "money", value: 200, max: 100000, hint: "한도가 없는 의료비" },
            { key: "others", label: "그 밖의 가족 의료비", type: "money", value: 0, max: 100000, hint: "1년에 700만 원까지" },
            { key: "insured", label: "받은 실손보험금", type: "money", value: 0, max: 100000 },
        ],
        method: [
            "낸 의료비에서 실손보험금을 뺍니다. 이 계산기는 한도가 없는 의료비에서 먼저 뺀다고 가정해요.",
            "총급여의 3%를 문턱으로 잡고, 한도가 있는 가족 의료비부터 문턱을 채웁니다.",
            "문턱을 넘은 금액에 16.5%(소득세 15%와 지방소득세)를 곱합니다. 그 밖의 가족 의료비는 700만 원까지만 인정해요.",
        ],
        examples: {
            caption: "본인 의료비 300만 원을 냈을 때 총급여별 공제액",
            label: "총급여",
            cases: [3000, 4000, 5000, 6000, 7000, 8000].map((n) => ({ label: `${n.toLocaleString("ko-KR")}만 원`, values: { salary: won(n), own: won(300), others: 0, insured: 0 } })),
        },
        cautions: [
            "난임시술비(30%)와 미숙아·선천성이상아 의료비(20%)는 공제율이 달라 넣지 않았습니다.",
            "미용·성형 수술비, 건강기능식품, 간병비, 해외 병원비는 공제 대상이 아니니 빼고 입력하세요.",
            "낼 세금(결정세액)이 공제액보다 적으면 그만큼만 줄어듭니다.",
        ],
        sources: [law("소득세법", "제59조의4", "특별세액공제")],
        posts: ["2026/12/medical-expense-tax-credit-3-percent-december-2026", "2026/12/year-end-tax-medical-expense-indemnity-insurance-2026", "2026/12/year-end-tax-simplified-service-missing-receipts-2026"],
    },
    {
        id: "hometown",
        slug: "hometown-donation",
        title: "고향사랑기부 세액공제 계산기",
        description: "기부 금액을 넣으면 고향사랑기부 세액공제액과 답례품 한도, 실제 부담을 계산합니다. 2027년 지역별 공제율도 반영했어요.",
        summary: "기부하면 세금과 답례품으로 얼마가 돌아오는지",
        fields: [
            { key: "amount", label: "기부 금액 (1년)", type: "money", value: 20, max: 2000 },
            {
                key: "region",
                label: "기부한 해와 지역",
                type: "select",
                value: 1,
                hint: "지자체별 권역은 시행령에서 정합니다",
                options: [
                    { label: "2026년 기부 (지역 공통)", value: 1 },
                    { label: "2027년 기부 · 1·2권역 등", value: 2 },
                    { label: "2027년 기부 · 3권역 등", value: 3 },
                    { label: "2027년 기부 · 4권역 등", value: 4 },
                ],
            },
        ],
        method: [
            "10만 원까지는 전액이 세금에서 빠집니다(지방소득세 포함).",
            "10만 원 초과 20만 원 이하는 44%입니다. 2027년에 3·4권역에 기부하면 55%예요.",
            "20만 원을 넘는 금액은 16.5%이고, 2027년에 4권역에 기부하면 27.5%입니다.",
            "답례품은 기부액의 30%까지 고를 수 있습니다.",
        ],
        examples: { caption: "2026년 기부분의 금액별 공제액", label: "기부액", cases: [10, 15, 20, 30, 50, 100].map((n) => ({ label: `${n}만 원`, values: { amount: won(n), region: 1 } })) },
        cautions: [
            "특별재난지역에 기부한 20만 원 초과분은 공제율이 33%로 더 높지만 이 계산에는 넣지 않았습니다.",
            "본인 명의로 낸 기부금만 공제되고, 남은 공제를 다음 해로 넘길 수 없습니다.",
            "사업자는 10만 원을 넘는 금액을 필요경비로 처리하므로 계산이 다릅니다.",
        ],
        sources: [law("조세특례제한법", "제58조", "고향사랑 기부금에 대한 세액공제"), { name: "행정안전부 고향사랑기부제 안내", url: "https://mois.go.kr/frt/sub/a06/b06/hometownLovedonation/screen.do" }],
        posts: ["2026/12/hometown-love-donation-tax-credit-deadline", "2026/11/donation-tax-credit-year-end-2026", "2026/12/political-donation-tax-credit-december-2026"],
    },
];

export const toolUrl = (tool: Pick<Tool, "slug">) => `/tools/${tool.slug}/`;

/** 이 글과 이어지는 계산기 (계산기 설명에서 첫 번째로 연결한 글만) */
export const toolForPost = (postId: string): Tool | undefined => TOOLS.find((t) => t.posts[0] === postId);
