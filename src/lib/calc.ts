// 계산기 계산식. 화면과 테스트가 같은 함수를 쓴다.
// 금액은 모두 원 단위. 법이 바뀌면 여기 숫자와 src/data/tools.ts 의 설명을 함께 고친다.

export type Values = Record<string, number>;
export interface Result {
    /** 가장 크게 보여줄 답 */
    label: string;
    value: number;
    rows: { label: string; value: number }[];
    note?: string;
}

// 비율 곱셈에서 생기는 소수 오차를 없애고 원 아래는 버린다
const won = (n: number) => Math.floor(Math.round(n * 1000) / 1000);

/** 국민연금 기준소득월액 상·하한 (2026.7~2027.6) */
const PENSION_BASE = { min: 410_000, max: 6_590_000 };

export function insuranceOf(pay: number, year: 2026 | 2027) {
    const base = pay > 0 ? Math.min(Math.max(Math.floor(pay / 1000) * 1000, PENSION_BASE.min), PENSION_BASE.max) : 0;
    const pension = won(base * (year === 2027 ? 0.05 : 0.0475));
    const health = won(pay * 0.03595);
    const care = won(pay * (year === 2027 ? 0.004997 : 0.004724));
    const employment = won(pay * 0.009);
    return { pension, health, care, employment, total: pension + health + care + employment };
}

export function insurance({ pay }: Values): Result {
    const before = insuranceOf(pay, 2026);
    const after = insuranceOf(pay, 2027);
    return {
        label: "2027년 한 달 본인 부담",
        value: after.total,
        rows: [
            { label: "국민연금 (5%)", value: after.pension },
            { label: "건강보험 (3.595%)", value: after.health },
            { label: "장기요양보험 (0.4997%)", value: after.care },
            { label: "고용보험 (0.9%)", value: after.employment },
            { label: "2026년보다 한 달에 더 내는 돈", value: after.total - before.total },
            { label: "4대보험을 뺀 월급 (소득세 빼기 전)", value: pay - after.total },
        ],
    };
}

export function rent({ monthly, months, salary, young, year }: Values): Result {
    const paid = monthly * months;
    const cap = year === 2027 ? 14_000_000 : 10_000_000;
    const target = Math.min(paid, cap);
    const rate = salary <= 55_000_000 || (young === 1 && year === 2027) ? 0.17 : 0.15;
    const credit = salary > 80_000_000 ? 0 : won(target * rate);
    return {
        label: "월세 세액공제액",
        value: credit,
        rows: [
            { label: "1년 동안 낸 월세", value: paid },
            { label: "공제 대상 월세 (한도 적용)", value: target },
            { label: "한도를 넘어 빠지는 월세", value: paid - target },
        ],
        note: salary > 80_000_000 ? "총급여가 8,000만 원을 넘으면 월세 세액공제를 받을 수 없어요." : `공제율 ${Math.round(rate * 100)}%를 적용했어요.`,
    };
}

export function pension({ savings, irp, salary, young, year }: Values): Result {
    const s = Math.min(savings, 6_000_000);
    const i = Math.min(irp, 9_000_000 - s);
    const low = salary <= 55_000_000;
    const savingsRate = low ? 0.165 : 0.132;
    const irpRate = low || (young === 1 && year === 2027) ? 0.165 : 0.132;
    // 한도를 넘게 넣었다면 공제율이 높은 IRP 쪽을 먼저 채우는 편이 유리하다
    const irpFirst = irpRate > savingsRate ? Math.min(irp, 9_000_000) : i;
    const savingsUsed = irpRate > savingsRate ? Math.min(s, 9_000_000 - irpFirst) : s;
    const credit = won(savingsUsed * savingsRate + irpFirst * irpRate);
    return {
        label: "줄어드는 세금 (지방소득세 포함)",
        value: credit,
        rows: [
            { label: "공제되는 연금저축", value: savingsUsed },
            { label: "공제되는 IRP", value: irpFirst },
            { label: "한도를 넘어 공제 안 되는 금액", value: savings + irp - savingsUsed - irpFirst },
            { label: "900만 원까지 남은 한도", value: 9_000_000 - savingsUsed - irpFirst },
        ],
        note: `공제율은 연금저축 ${(savingsRate * 100).toFixed(1)}%, IRP ${(irpRate * 100).toFixed(1)}%예요.`,
    };
}

export function card({ salary, credit, check, kids }: Values): Result {
    const floor = salary * 0.25;
    const fromCredit = Math.max(0, credit - floor) * 0.15;
    const fromCheck = Math.max(0, check - Math.max(0, floor - credit)) * 0.3;
    const k = Math.min(kids, 2);
    const cap = salary <= 70_000_000 ? 3_000_000 + k * 500_000 : 2_500_000 + k * 250_000;
    const raw = won(fromCredit + fromCheck);
    const deduction = Math.min(raw, cap);
    return {
        label: "신용카드 소득공제액",
        value: deduction,
        rows: [
            { label: "공제가 시작되는 문턱 (총급여 25%)", value: won(floor) },
            { label: "내 기본 한도", value: cap },
            { label: "한도까지 남은 공제액", value: cap - deduction },
            { label: "세율 15% 구간에서 줄어드는 세금", value: won(deduction * 0.165) },
            { label: "세율 24% 구간에서 줄어드는 세금", value: won(deduction * 0.264) },
        ],
        note:
            credit + check <= floor
                ? "아직 문턱을 넘지 않아 공제액이 없어요."
                : raw > cap
                  ? "기본 한도를 다 채웠어요. 전통시장 같은 추가 한도는 이 계산에 넣지 않았습니다."
                  : undefined,
    };
}

export function medical({ salary, own, others, insured }: Values): Result {
    // 실손보험금은 본인 등 한도 없는 의료비에서 먼저 뺀다고 가정한다
    const ownNet = Math.max(0, own - insured);
    const othersNet = Math.max(0, others - Math.max(0, insured - own));
    const floor = won(salary * 0.03);
    const limited = Math.min(Math.max(0, othersNet - floor), 7_000_000);
    const unlimited = Math.max(0, ownNet - Math.max(0, floor - othersNet));
    const target = limited + unlimited;
    return {
        label: "줄어드는 세금 (지방소득세 포함)",
        value: won(target * 0.165),
        rows: [
            { label: "공제가 시작되는 문턱 (총급여 3%)", value: floor },
            { label: "보험금을 뺀 의료비", value: ownNet + othersNet },
            { label: "공제 대상 의료비", value: target },
            { label: "문턱까지 모자란 금액", value: Math.max(0, floor - ownNet - othersNet) },
        ],
        note: target === 0 ? "의료비가 문턱을 넘지 않아 공제액이 없어요." : undefined,
    };
}

export function hometown({ amount, region }: Values): Result {
    // region: 1 = 2026년 기부분 또는 1·2권역, 3 = 3권역, 4 = 4권역 (2027년 기부분)
    const a = Math.min(amount, 20_000_000);
    const mid = region >= 3 ? 0.55 : 0.44;
    const high = region === 4 ? 0.275 : 0.165;
    const credit = won(Math.min(a, 100_000) + Math.min(Math.max(0, a - 100_000), 100_000) * mid + Math.max(0, a - 200_000) * high);
    const gift = won(a * 0.3);
    return {
        label: "줄어드는 세금 (지방소득세 포함)",
        value: credit,
        rows: [
            { label: "받을 수 있는 답례품 (최대 30%)", value: gift },
            { label: "세금만 빼고 본 실제 부담", value: a - credit },
            { label: "답례품까지 뺀 실제 부담", value: a - credit - gift },
        ],
        note: amount > 20_000_000 ? "1년에 2,000만 원까지만 기부할 수 있어 그 금액으로 계산했어요." : a - credit - gift < 0 ? "실제 부담이 마이너스면 기부액보다 돌려받는 몫이 크다는 뜻이에요." : undefined,
    };
}

export const CALCULATORS = {
    insurance,
    rent,
    pension,
    card,
    medical,
    hometown,
} satisfies Record<string, (v: Values) => Result>;

export type CalculatorId = keyof typeof CALCULATORS;

export const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;
