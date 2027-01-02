// 블로그 글의 계산표와 계산기가 같은 답을 내는지 확인한다: pnpm test
import test from "node:test";
import assert from "node:assert/strict";
import { card, hometown, insurance, insuranceOf, medical, pension, rent } from "../src/lib/calc.ts";

const man = (n: number) => n * 10_000;

test("4대보험: 월급 300만 원이면 299,841원, 2026년보다 8,319원 늘어난다", () => {
    assert.equal(insuranceOf(man(300), 2026).total, 291_522);
    assert.equal(insurance({ pay: man(300) }).value, 299_841);
    assert.equal(insurance({ pay: man(300) }).rows[4].value, 8_319);
});

test("4대보험: 국민연금은 상한 659만 원에서 멈춘다", () => {
    assert.equal(insuranceOf(man(1000), 2027).pension, 329_500);
    assert.equal(insuranceOf(man(1000), 2026).pension, 313_025);
    assert.equal(insuranceOf(0, 2027).total, 0);
});

test("월세: 연도별 한도와 청년 공제율", () => {
    const base = { months: 12, young: 0 };
    assert.equal(rent({ ...base, monthly: man(50), salary: man(4000), year: 2026 }).value, 1_020_000);
    assert.equal(rent({ ...base, monthly: man(100), salary: man(4000), year: 2026 }).value, 1_700_000);
    assert.equal(rent({ ...base, monthly: man(120), salary: man(4000), year: 2027 }).value, 2_380_000);
    assert.equal(rent({ ...base, monthly: man(100), salary: man(6000), year: 2027 }).value, 1_800_000);
    assert.equal(rent({ ...base, monthly: man(100), salary: man(6000), year: 2027, young: 1 }).value, 2_040_000);
    assert.equal(rent({ ...base, monthly: man(100), salary: man(6000), year: 2026, young: 1 }).value, 1_500_000);
    assert.equal(rent({ ...base, monthly: man(100), salary: man(8001), year: 2027 }).value, 0);
});

test("연금: 한도와 청년 IRP 특례", () => {
    const base = { young: 0, year: 2026 };
    assert.equal(pension({ ...base, savings: man(600), irp: man(300), salary: man(5000) }).value, 1_485_000);
    assert.equal(pension({ ...base, savings: man(900), irp: 0, salary: man(7000) }).value, 792_000);
    assert.equal(pension({ savings: man(600), irp: man(300), salary: man(6000), young: 1, year: 2027 }).value, 1_287_000);
    assert.equal(pension({ savings: 0, irp: man(900), salary: man(6000), young: 1, year: 2027 }).value, 1_485_000);
    assert.equal(pension({ savings: man(600), irp: man(900), salary: man(6000), young: 1, year: 2027 }).value, 1_485_000);
});

test("신용카드: 문턱은 신용카드에서 먼저 빠지고 한도는 자녀 수로 달라진다", () => {
    assert.equal(card({ salary: man(5000), credit: man(1500), check: man(900), kids: 2 }).value, 3_075_000);
    assert.equal(card({ salary: man(5000), credit: man(1500), check: man(900), kids: 0 }).value, 3_000_000);
    assert.equal(card({ salary: man(5000), credit: man(3000), check: man(200), kids: 2 }).value, 3_225_000);
    assert.equal(card({ salary: man(5000), credit: man(1000), check: man(200), kids: 0 }).value, 0);
    assert.equal(card({ salary: man(8000), credit: man(9000), check: 0, kids: 3 }).value, 3_000_000);
});

test("의료비: 3% 문턱과 700만 원 한도", () => {
    const base = { others: 0, insured: 0 };
    assert.equal(medical({ ...base, salary: man(4000), own: man(300) }).value, 297_000);
    assert.equal(medical({ ...base, salary: man(7000), own: man(200) }).value, 0);
    assert.equal(medical({ salary: man(4000), own: 0, others: man(1000), insured: 0 }).value, 1_155_000);
    assert.equal(medical({ salary: man(4000), own: man(200), others: man(50), insured: man(30) }).value, 165_000);
});

test("고향사랑기부: 구간별 공제율과 2027년 권역", () => {
    assert.equal(hometown({ amount: man(10), region: 1 }).value, 100_000);
    assert.equal(hometown({ amount: man(20), region: 1 }).value, 144_000);
    assert.equal(hometown({ amount: man(100), region: 1 }).value, 276_000);
    assert.equal(hometown({ amount: man(30), region: 3 }).value, 171_500);
    assert.equal(hometown({ amount: man(30), region: 4 }).value, 182_500);
});
