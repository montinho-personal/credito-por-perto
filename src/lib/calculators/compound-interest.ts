/**
 * Motor da calculadora de juros compostos.
 *
 * Montante com capitalização composta mensal:
 *   M = C · (1 + i)^n + A · ((1 + i)^n − 1) / i
 * onde C é o valor inicial, i a taxa mensal em decimal, n o número de meses
 * e A um valor mensal opcional somado ao fim de cada mês (aporte ou nova
 * compra). Com i = 0, o montante é C + A · n.
 *
 * A comparação com juros simples usa M = C · (1 + i · n) + A · n + A · i ·
 * (soma dos meses que cada aporte ficou aplicado), para mostrar o efeito de
 * "juros sobre juros" na mesma base.
 *
 * O que este motor NÃO faz — e a interface repete:
 * - não é parcela de empréstimo (para isso há a calculadora de empréstimo);
 * - não considera IOF, tarifas, seguros, impostos de investimento nem
 *   inflação;
 * - não representa contrato algum: é a conta matemática do regime composto.
 *
 * Tudo roda no navegador; nenhum valor digitado sai do aparelho.
 */

import { annualToMonthlyRate } from "@/lib/calculators/loan";

export type RateBase = "mensal" | "anual";
export type TermUnit = "meses" | "anos";

/** Limites técnicos de proteção, não juízo sobre o mercado. */
export const MAX_RATE_PERCENT = 1_000;
export const MAX_MONTHS = 600;
export const MAX_AMOUNT = 1_000_000_000;

export interface CompoundInput {
  initial: number;
  ratePercent: number;
  rateBase: RateBase;
  term: number;
  termUnit: TermUnit;
  monthly?: number;
}

export interface CompoundRow {
  month: number;
  balance: number;
  contributed: number;
  interest: number;
}

export interface CompoundResult {
  monthlyRatePercent: number;
  months: number;
  finalAmount: number;
  totalContributed: number;
  totalInterest: number;
  simpleFinalAmount: number;
  simpleInterest: number;
  /** Diferença entre o montante composto e o simples, em reais. */
  compoundEffect: number;
  /** Linhas por ano (ou por mês, quando o prazo tem até 24 meses). */
  rows: CompoundRow[];
}

export type CompoundError =
  | "initial-invalid"
  | "rate-invalid"
  | "rate-too-large"
  | "term-invalid"
  | "term-too-long"
  | "monthly-invalid"
  | "amount-too-large";

export function validateCompound(input: CompoundInput): CompoundError | null {
  const monthly = input.monthly ?? 0;
  if (!Number.isFinite(input.initial) || input.initial < 0) return "initial-invalid";
  if (!Number.isFinite(monthly) || monthly < 0) return "monthly-invalid";
  if (input.initial === 0 && monthly === 0) return "initial-invalid";
  if (input.initial > MAX_AMOUNT || monthly > MAX_AMOUNT) return "amount-too-large";
  if (!Number.isFinite(input.ratePercent) || input.ratePercent < 0) return "rate-invalid";
  if (input.ratePercent > MAX_RATE_PERCENT) return "rate-too-large";
  if (!Number.isFinite(input.term) || input.term <= 0 || !Number.isInteger(input.term))
    return "term-invalid";
  if (toMonths(input.term, input.termUnit) > MAX_MONTHS) return "term-too-long";
  return null;
}

export function toMonths(term: number, unit: TermUnit): number {
  return unit === "anos" ? term * 12 : term;
}

export function monthlyRateOf(ratePercent: number, base: RateBase): number {
  return base === "anual" ? annualToMonthlyRate(ratePercent) : ratePercent;
}

export function computeCompound(input: CompoundInput): CompoundResult {
  const months = toMonths(input.term, input.termUnit);
  const monthlyRatePercent = monthlyRateOf(input.ratePercent, input.rateBase);
  const i = monthlyRatePercent / 100;
  const monthly = input.monthly ?? 0;

  const rows: CompoundRow[] = [];
  const step = months <= 24 ? 1 : 12;
  let balance = input.initial;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + monthly;
    if (m % step === 0 || m === months) {
      const contributed = input.initial + monthly * m;
      rows.push({ month: m, balance, contributed, interest: balance - contributed });
    }
  }

  const totalContributed = input.initial + monthly * months;
  const finalAmount = balance;
  // Juros simples: cada aporte rende i por mês, sem juros sobre juros.
  // O aporte do mês k fica aplicado (months − k) meses.
  const monthsAppliedSum = (months * (months - 1)) / 2;
  const simpleInterest = input.initial * i * months + monthly * i * monthsAppliedSum;
  const simpleFinalAmount = totalContributed + simpleInterest;

  return {
    monthlyRatePercent,
    months,
    finalAmount,
    totalContributed,
    totalInterest: finalAmount - totalContributed,
    simpleFinalAmount,
    simpleInterest,
    compoundEffect: finalAmount - simpleFinalAmount,
    rows,
  };
}

/** "1.234,56", "1234,56", "1234.56", "1234" → número; null se inválido. */
export function parseAmountBR(raw: string): number | null {
  let s = raw.replace(/[R$\s]/g, "");
  if (s === "") return null;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else {
    const lastDot = s.lastIndexOf(".");
    if (lastDot !== -1) {
      const decimals = s.length - lastDot - 1;
      s =
        decimals >= 1 && decimals <= 2
          ? s.slice(0, lastDot).replace(/\./g, "") + "." + s.slice(lastDot + 1)
          : s.replace(/\./g, "");
    }
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Number(s);
}

/** "2,5" / "2.5" / "2,5%" → número; null se inválido. */
export function parseRateInput(raw: string): number | null {
  const cleaned = raw.replace(/[%\s]/g, "").replace(",", ".");
  if (cleaned === "" || !/^\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** Inteiro positivo ("12") → número; null se vazio, decimal ou texto. */
export function parseTermInput(raw: string): number | null {
  const cleaned = raw.trim();
  if (!/^\d+$/.test(cleaned)) return null;
  return Number(cleaned);
}
