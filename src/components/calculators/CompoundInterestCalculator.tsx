"use client";

import Link from "next/link";
import { useState } from "react";
import {
  computeCompound,
  parseAmountBR,
  parseRateInput,
  parseTermInput,
  validateCompound,
  type CompoundResult,
  type RateBase,
  type TermUnit,
} from "@/lib/calculators/compound-interest";
import { formatBRL } from "@/lib/calculators/loan";
import { formatRatePercent } from "@/lib/calculators/rate-converter";

/* Tudo é calculado no navegador. Nenhum valor digitado é enviado ou gravado. */

const ERROR_COPY: Record<string, string> = {
  "initial-invalid": "Informe o valor inicial (ex.: 1.000). Ele pode ser zero se houver valor mensal.",
  "monthly-invalid": "O valor mensal precisa ser um número igual ou maior que zero.",
  "amount-too-large": "Valor alto demais para esta conta — confira os números.",
  "rate-invalid": "Informe a taxa de juros (ex.: 2 ou 2,5).",
  "rate-too-large": "Taxa alta demais para uma conta útil — confira se o valor está correto.",
  "term-invalid": "Informe o prazo em número inteiro (ex.: 12).",
  "term-too-long": "O prazo máximo desta calculadora é de 600 meses (50 anos).",
};

const inputClass =
  "w-full rounded-xl border border-brand-border bg-white px-4 py-3 text-lg font-semibold text-brand-navy outline-none focus:border-brand-teal";
const selectClass =
  "rounded-xl border border-brand-border bg-white px-3 py-3 text-base text-brand-text outline-none focus:border-brand-teal";

function monthLabel(month: number, total: number): string {
  if (total <= 24) return `${month}º mês`;
  const years = Math.floor(month / 12);
  const rest = month % 12;
  if (rest === 0) return years === 1 ? "1 ano" : `${years} anos`;
  return `${years} ${years === 1 ? "ano" : "anos"} e ${rest} ${rest === 1 ? "mês" : "meses"}`;
}

function durationLabel(months: number): string {
  if (months < 12 || months % 12 !== 0) return months === 1 ? "1 mês" : `${months} meses`;
  const years = months / 12;
  return years === 1 ? "1 ano" : `${years} anos`;
}

export function CompoundInterestCalculator() {
  const [initial, setInitial] = useState("");
  const [rate, setRate] = useState("");
  const [rateBase, setRateBase] = useState<RateBase>("mensal");
  const [term, setTerm] = useState("");
  const [termUnit, setTermUnit] = useState<TermUnit>("meses");
  const [monthly, setMonthly] = useState("");
  const [result, setResult] = useState<CompoundResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function compute() {
    const initialValue = initial.trim() === "" ? 0 : parseAmountBR(initial);
    const monthlyValue = monthly.trim() === "" ? 0 : parseAmountBR(monthly);
    const rateValue = parseRateInput(rate);
    const termValue = parseTermInput(term);
    const input = {
      initial: initialValue ?? Number.NaN,
      ratePercent: rateValue ?? Number.NaN,
      rateBase,
      term: termValue ?? Number.NaN,
      termUnit,
      monthly: monthlyValue ?? Number.NaN,
    };
    const problem = validateCompound(input);
    if (problem) {
      setError(ERROR_COPY[problem] ?? ERROR_COPY["rate-invalid"]!);
      setResult(null);
      return;
    }
    setError(null);
    setResult(computeCompound(input));
  }

  return (
    <section
      aria-label="Calculadora de juros compostos"
      className="rounded-2xl border border-brand-border bg-brand-surface-soft/50 p-4 sm:p-6"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          compute();
        }}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="jc-inicial" className="text-sm font-semibold text-brand-navy">
            Valor inicial (R$)
          </label>
          <input
            id="jc-inicial"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="1.000,00"
            value={initial}
            onChange={(e) => setInitial(e.target.value)}
            className={`mt-1 ${inputClass}`}
          />
          <p className="mt-1 text-xs text-brand-muted">A dívida de hoje ou o valor aplicado.</p>
        </div>

        <div>
          <label htmlFor="jc-taxa" className="text-sm font-semibold text-brand-navy">
            Taxa de juros (%)
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="jc-taxa"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="2,00"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className={inputClass}
            />
            <select
              aria-label="A taxa é ao mês ou ao ano"
              value={rateBase}
              onChange={(e) => setRateBase(e.target.value as RateBase)}
              className={selectClass}
            >
              <option value="mensal">ao mês</option>
              <option value="anual">ao ano</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="jc-prazo" className="text-sm font-semibold text-brand-navy">
            Prazo
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="jc-prazo"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="12"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className={inputClass}
            />
            <select
              aria-label="O prazo é em meses ou em anos"
              value={termUnit}
              onChange={(e) => setTermUnit(e.target.value as TermUnit)}
              className={selectClass}
            >
              <option value="meses">meses</option>
              <option value="anos">anos</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="jc-mensal" className="text-sm font-semibold text-brand-navy">
            Valor somado todo mês (R$, opcional)
          </label>
          <input
            id="jc-mensal"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0,00"
            value={monthly}
            onChange={(e) => setMonthly(e.target.value)}
            className={`mt-1 ${inputClass}`}
          />
          <p className="mt-1 text-xs text-brand-muted">Um aporte mensal, ou uma compra nova por mês.</p>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full rounded-xl bg-brand-navy px-6 py-3.5 font-semibold text-white transition-colors hover:bg-brand-navy/90 sm:w-auto"
          >
            Calcular juros compostos
          </button>
        </div>
      </form>

      <div aria-live="polite" className="mt-5">
        {error ? (
          <p className="rounded-xl border border-brand-warning/40 bg-brand-warning-soft p-4 text-sm text-brand-text">
            {error}
          </p>
        ) : null}

        {result ? (
          <div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-brand-border bg-white p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-muted">
                  Valor no fim do prazo
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-brand-navy">
                  {formatBRL(result.finalAmount)}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border bg-white p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-muted">
                  Só de juros
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-brand-navy">
                  {formatBRL(result.totalInterest)}
                </p>
              </div>
              <div className="rounded-xl border border-brand-border bg-white p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-muted">
                  Juros sobre juros
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-brand-navy">
                  {formatBRL(result.compoundEffect)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-brand-text">
              Em {durationLabel(result.months)} a{" "}
              {formatRatePercent(result.monthlyRatePercent)} ao mês, os{" "}
              {formatBRL(result.totalContributed)} viram {formatBRL(result.finalAmount)}. Com juros
              simples, seriam {formatBRL(result.simpleFinalAmount)}: a diferença de{" "}
              {formatBRL(result.compoundEffect)} são os juros que incidiram sobre os juros dos meses
              anteriores.
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-brand-border bg-white">
              <table className="w-full text-sm">
                <caption className="sr-only">Evolução do saldo com juros compostos</caption>
                <thead>
                  <tr className="border-b border-brand-border text-left text-xs uppercase tracking-wide text-brand-muted">
                    <th className="px-3 py-2">Quando</th>
                    <th className="px-3 py-2">Saldo</th>
                    <th className="px-3 py-2">Juros acumulados</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.month} className="border-t border-brand-border/60 text-brand-text">
                      <td className="px-3 py-1.5">{monthLabel(row.month, result.months)}</td>
                      <td className="px-3 py-1.5 font-semibold text-brand-navy">{formatBRL(row.balance)}</td>
                      <td className="px-3 py-1.5">{formatBRL(row.interest)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 rounded-xl bg-brand-surface-soft p-4 text-sm leading-relaxed">
              <p className="font-bold text-brand-navy">É uma dívida que está crescendo?</p>
              <p className="mt-1 text-brand-text">
                Veja quanto custa{" "}
                <Link href="/calculadoras/juros-cartao-credito/" className="font-semibold text-brand-teal-dark underline">
                  o rotativo do cartão
                </Link>{" "}
                ou monte um{" "}
                <Link href="/calculadoras/plano-para-sair-das-dividas/" className="text-brand-teal-dark underline">
                  plano para sair das dívidas
                </Link>
                .
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <p className="mt-6 rounded-lg border border-brand-warning/30 bg-brand-warning-soft p-4 text-sm leading-relaxed text-brand-warning">
        Esta é a conta matemática dos juros compostos, mês a mês. Ela não é a parcela de um
        empréstimo e não inclui IOF, tarifas, seguros, impostos sobre rendimento nem inflação. Para
        crédito, o número que compara propostas é o{" "}
        <Link href="/juros-e-cet/o-que-e-cet/" className="underline">
          CET
        </Link>
        .
      </p>
    </section>
  );
}
