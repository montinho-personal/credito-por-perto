import { describe, expect, it } from "vitest";
import {
  computeCompound,
  parseAmountBR,
  parseRateInput,
  parseTermInput,
  validateCompound,
} from "@/lib/calculators/compound-interest";

describe("juros compostos", () => {
  it("R$ 1.000 a 1% ao mês por 12 meses dá R$ 1.126,83", () => {
    const r = computeCompound({ initial: 1000, ratePercent: 1, rateBase: "mensal", term: 12, termUnit: "meses" });
    expect(r.finalAmount).toBeCloseTo(1126.825, 2);
    expect(r.totalInterest).toBeCloseTo(126.825, 2);
    expect(r.simpleFinalAmount).toBeCloseTo(1120, 6);
    expect(r.compoundEffect).toBeCloseTo(6.825, 2);
    expect(r.rows).toHaveLength(12);
  });

  it("taxa anual vira mensal equivalente", () => {
    const r = computeCompound({ initial: 1000, ratePercent: 12.6825, rateBase: "anual", term: 1, termUnit: "anos" });
    expect(r.monthlyRatePercent).toBeCloseTo(1, 4);
    expect(r.finalAmount).toBeCloseTo(1126.825, 2);
  });

  it("com valor mensal, bate com a fórmula fechada", () => {
    const C = 500, A = 100, i = 0.01, n = 24;
    const r = computeCompound({ initial: C, ratePercent: 1, rateBase: "mensal", term: n, termUnit: "meses", monthly: A });
    const expected = C * (1 + i) ** n + (A * ((1 + i) ** n - 1)) / i;
    expect(r.finalAmount).toBeCloseTo(expected, 6);
    expect(r.totalContributed).toBe(C + A * n);
  });

  it("taxa zero não gera juros", () => {
    const r = computeCompound({ initial: 1000, ratePercent: 0, rateBase: "mensal", term: 10, termUnit: "meses", monthly: 50 });
    expect(r.finalAmount).toBe(1500);
    expect(r.totalInterest).toBe(0);
    expect(r.simpleInterest).toBe(0);
  });

  it("prazo longo agrupa por ano", () => {
    const r = computeCompound({ initial: 1000, ratePercent: 1, rateBase: "mensal", term: 5, termUnit: "anos" });
    expect(r.rows.map((x) => x.month)).toEqual([12, 24, 36, 48, 60]);
  });

  it("valida entradas fora do limite", () => {
    const base = { initial: 1000, ratePercent: 2, rateBase: "mensal" as const, term: 12, termUnit: "meses" as const };
    expect(validateCompound(base)).toBeNull();
    expect(validateCompound({ ...base, ratePercent: 1001 })).toBe("rate-too-large");
    expect(validateCompound({ ...base, term: 601 })).toBe("term-too-long");
    expect(validateCompound({ ...base, term: 0 })).toBe("term-invalid");
    expect(validateCompound({ ...base, initial: 0 })).toBe("initial-invalid");
    expect(validateCompound({ ...base, initial: 0, monthly: 100 })).toBeNull();
  });

  it("lê números no formato brasileiro", () => {
    expect(parseAmountBR("R$ 1.234,56")).toBe(1234.56);
    expect(parseAmountBR("10.000")).toBe(10000);
    expect(parseAmountBR("abc")).toBeNull();
    expect(parseRateInput("2,5%")).toBe(2.5);
    expect(parseRateInput("-1")).toBeNull();
    expect(parseTermInput("36")).toBe(36);
    expect(parseTermInput("12,5")).toBeNull();
  });
});
