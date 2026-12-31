import Link from "next/link";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata/build";
import { webPageJsonLd } from "@/lib/schema/jsonld";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { CompoundInterestCalculator } from "@/components/calculators/CompoundInterestCalculator";
import { ToolNextSteps } from "@/components/journeys/ToolNextSteps";
import { computeCompound } from "@/lib/calculators/compound-interest";
import { formatBRL } from "@/lib/calculators/loan";

export const metadata: Metadata = buildMetadata({
  title: "Calculadora de juros compostos: fórmula, exemplos e simulação",
  description:
    "Calcule juros compostos com taxa ao mês ou ao ano e valor mensal opcional. Veja a fórmula, a diferença para juros simples e o que a lei diz no empréstimo. Grátis, sem cadastro.",
  path: "/calculadoras/juros-compostos/",
});

const EXAMPLE_RATES = [1, 2, 3, 8];
const EXAMPLE_MONTHS = [12, 24, 60];

export default function JurosCompostosPage() {
  const table = EXAMPLE_RATES.map((rate) => ({
    rate,
    cells: EXAMPLE_MONTHS.map((months) =>
      computeCompound({ initial: 1000, ratePercent: rate, rateBase: "mensal", term: months, termUnit: "meses" }),
    ),
  }));

  return (
    <div
      data-track-area="ferramenta"
      data-track="juros-compostos"
      className="mx-auto max-w-4xl px-4 py-8"
    >
      <JsonLd
        data={webPageJsonLd(
          "Calculadora de juros compostos",
          "Calcule o valor final, os juros e o efeito dos juros sobre juros com capitalização mensal, com taxa ao mês ou ao ano.",
          "/calculadoras/juros-compostos/",
        )}
      />
      <Breadcrumbs
        items={[
          { name: "Início", path: "/" },
          { name: "Calculadoras", path: "/calculadoras/" },
          { name: "Juros compostos", path: "/calculadoras/juros-compostos/" },
        ]}
      />

      <header className="mt-6">
        <h1 className="font-serif text-3xl font-bold leading-tight text-brand-navy md:text-4xl">
          Calculadora de juros compostos
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-brand-muted">
          Juros compostos são os juros calculados sobre o valor inicial somado aos juros já
          acumulados: os juros sobre juros. Informe o valor, a taxa e o prazo e veja quanto a
          dívida ou a aplicação vira, mês a mês. A conta roda no seu aparelho, sem cadastro.
        </p>
      </header>

      <div className="mt-6">
        <CompoundInterestCalculator />
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold text-brand-navy">
          Quanto R$ 1.000 vira com juros compostos
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-brand-border bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-border text-left text-xs uppercase tracking-wide text-brand-muted">
                <th className="px-4 py-2">Taxa ao mês</th>
                <th className="px-4 py-2">12 meses</th>
                <th className="px-4 py-2">24 meses</th>
                <th className="px-4 py-2">60 meses</th>
              </tr>
            </thead>
            <tbody>
              {table.map((row) => (
                <tr key={row.rate} className="border-t border-brand-border/60 text-brand-text">
                  <td className="px-4 py-1.5 font-semibold">{row.rate}%</td>
                  {row.cells.map((cell) => (
                    <td key={cell.months} className="px-4 py-1.5">
                      {formatBRL(cell.finalAmount)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-brand-muted">
          Conta matemática, sem IOF, tarifas, seguros, impostos nem inflação. A 3% ao mês, com juros
          simples, R$ 1.000 virariam R$ 2.800 em 60 meses; com juros compostos, viram{" "}
          {formatBRL(table[2]!.cells[2]!.finalAmount)}.
        </p>
      </section>

      <ToolNextSteps toolId="juros-compostos" />

      <section aria-labelledby="o-que-sao" className="article-body mt-12">
        <h2 id="o-que-sao">O que são juros compostos?</h2>
        <p>
          É o regime em que os juros de cada período são somados ao saldo e passam a render juros
          no período seguinte. Com R$ 1.000 a 2% ao mês, o saldo vai a R$ 1.020 no primeiro mês,
          R$ 1.040,40 no segundo e R$ 1.061,21 no terceiro. No segundo mês, os 2% incidem também
          sobre os R$ 20 de juros do primeiro. Em aplicações, isso acelera o crescimento; em
          dívidas, faz o saldo crescer como bola de neve.
        </p>

        <h2 id="formula">Qual é a fórmula dos juros compostos?</h2>
        <p>
          <strong>M = C × (1 + i)ⁿ</strong>, em que M é o montante final, C o valor inicial, i a
          taxa por período em decimal (2% = 0,02) e n o número de períodos, na mesma unidade da
          taxa. Os juros são a diferença: J = M − C. Com valor somado todo mês (A), entra mais um
          termo: M = C × (1 + i)ⁿ + A × [(1 + i)ⁿ − 1] ÷ i.
        </p>

        <h2 id="simples-ou-compostos">Qual a diferença entre juros simples e compostos?</h2>
        <p>
          Nos juros simples, a taxa incide sempre sobre o valor inicial: M = C × (1 + i × n). Nos
          compostos, incide sobre o saldo que já inclui os juros anteriores. Em prazos curtos, a
          diferença é pequena; em prazos longos ou com taxas altas, ela dispara, como mostra a
          tabela acima. A calculadora compara as duas contas.
        </p>

        <h2 id="no-emprestimo">Banco pode cobrar juros compostos no empréstimo?</h2>
        <p>
          Pode. Nas operações das instituições do Sistema Financeiro Nacional, a lei admite a
          capitalização de juros com periodicidade inferior a um ano (
          <a href="https://www.planalto.gov.br/ccivil_03/mpv/2170-36.htm" rel="noopener noreferrer" target="_blank">
            Medida Provisória nº 2.170-36/2001
          </a>
          , art. 5º). O Superior Tribunal de Justiça fixou que a capitalização mensal é permitida
          nos contratos a partir de 31/3/2000,{" "}
          <strong>desde que expressamente pactuada</strong> (
          <a href="https://scon.stj.jus.br/SCON/sumstj/toc.jsp?livre=%27539%27.num.&b=SUMU" rel="noopener noreferrer" target="_blank">
            Súmula 539
          </a>
          ). E basta o contrato trazer uma taxa anual maior que doze vezes a mensal para permitir a
          cobrança da taxa efetiva anual (
          <a href="https://scon.stj.jus.br/SCON/sumstj/toc.jsp?livre=%27541%27.num.&b=SUMU" rel="noopener noreferrer" target="_blank">
            Súmula 541
          </a>
          ).
        </p>
        <p>
          A mesma medida provisória dá ao devedor um direito útil: quando ele pedir, o credor
          apura o valor exato da dívida ou do saldo devedor em <strong>planilha de cálculo</strong>{" "}
          que mostre de forma clara o principal, os encargos, a parcela de juros e os critérios de
          incidência, e as multas (art. 5º, parágrafo único).
        </p>

        <h2 id="entre-pessoas">E num empréstimo entre pessoas?</h2>
        <p>
          Fora do sistema financeiro, a{" "}
          <a href="https://www.planalto.gov.br/ccivil_03/decreto/d22626.htm" rel="noopener noreferrer" target="_blank">
            Lei da Usura (Decreto nº 22.626/1933)
          </a>{" "}
          proíbe contar juros dos juros, com exceção da acumulação de juros vencidos aos saldos
          líquidos em conta corrente de ano a ano (art. 4º). As outras regras do empréstimo entre
          amigos e parentes estão em{" "}
          <Link href="/organizacao-financeira/emprestar-dinheiro-para-amigo-ou-parente/">
            emprestar dinheiro para amigo ou parente
          </Link>
          .
        </p>

        <h2 id="divida">Por que a dívida em atraso cresce tão rápido?</h2>
        <p>
          Porque as linhas mais caras, como o rotativo do cartão e o cheque especial, cobram taxa
          ao mês sobre um saldo que já inclui os juros anteriores. Na tabela acima, R$ 1.000 a 8%
          ao mês passam de R$ 6 mil em dois anos. Para ver a conta do seu cartão, use a{" "}
          <Link href="/calculadoras/juros-cartao-credito/">calculadora de juros do cartão</Link>; para
          sair do saldo, o caminho está em{" "}
          <Link href="/organizacao-financeira/como-sair-do-rotativo/">como sair do rotativo</Link>.
        </p>

        <h2 id="parcela">A calculadora mostra a parcela do empréstimo?</h2>
        <p>
          Não. Ela mostra quanto um valor vira com juros compostos. A parcela de um empréstimo
          paga os juros e parte da dívida a cada mês, pela tabela Price ou pela SAC: use a{" "}
          <Link href="/calculadoras/emprestimo/">calculadora de empréstimo</Link> ou leia{" "}
          <Link href="/juros-e-cet/como-calcular-juros-de-emprestimo/">como calcular os juros de um empréstimo</Link>.
          Para mudar a taxa de base, de mensal para anual, use o{" "}
          <Link href="/calculadoras/conversor-de-taxas/">conversor de taxas</Link>.
        </p>

        <h2 id="excel-hp12c">Como calcular juros compostos no Excel ou na HP12C?</h2>
        <p>
          No Excel ou no Google Planilhas, com o valor em A1, a taxa em decimal em B1 e os meses
          em C1, use <code>=A1*(1+B1)^C1</code>, ou <code>=VF(B1;C1;0;-A1)</code>. Na HP12C: 1000,
          CHS, PV; 2, i; 12, n; e aperte FV. O visor mostra 1.268,24.
        </p>

        <h2 id="banco-central">O Banco Central tem calculadora de juros compostos?</h2>
        <p>
          Tem a{" "}
          <a href="https://www.bcb.gov.br/meubc/calculadoradocidadao" rel="noopener noreferrer" target="_blank">
            Calculadora do Cidadão
          </a>
          , que projeta um valor no futuro com uma taxa de juros e simula aplicações com depósitos
          regulares e financiamentos com prestações fixas. O próprio Banco Central avisa que ela
          não verifica se os cálculos das instituições nas operações de crédito estão corretos,
          porque pode haver custos não considerados, como seguros e encargos.
        </p>

        <h2 id="metodologia">Como fazemos a conta?</h2>
        <p>
          1) Se a taxa for anual, convertemos para a mensal equivalente: (1 + taxa anual)^(1/12) −
          1. 2) Aplicamos a taxa mês a mês sobre o saldo e somamos, no fim de cada mês, o valor
          mensal informado. 3) Para a comparação, calculamos os juros simples sobre os mesmos
          valores. 4) Arredondamos só na apresentação. A conta não inclui IOF, tarifas, seguros,
          impostos sobre rendimento nem inflação, e não substitui o contrato. Nenhum valor
          digitado sai do seu aparelho. Encontrou algo errado? Veja a{" "}
          <Link href="/politica-de-correcoes/">política de correções</Link>. Fontes conferidas em
          31/12/2026.
        </p>
      </section>
    </div>
  );
}
