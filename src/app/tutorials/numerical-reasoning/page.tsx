import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Raciocínio numérico — Guia de técnica | EPSO AI Trainer",
};

// Conteúdo didático estático, em português europeu (pt-PT).
// Static teaching content. Operation types mirror src/lib/numericalType.ts so
// learn-mode tags and this guide stay aligned. Worked examples are hand-authored
// teaching arithmetic, not official EPSO items.

interface OpType {
  name: string;
  method: string;
  trap: string;
  example: string;
}

const BEGINNER_ORDER: OpType[] = [
  {
    name: "Parte do total",
    method: "Uma parte como percentagem do todo: parte ÷ total × 100.",
    trap: "Denominador errado — use o total completo que o enunciado pede, não um subtotal nem uma única célula.",
    example:
      "Solar 24 + Eólica 80 + Hídrica 56 = 160. Peso do solar = 24 / 160 = 15%.",
  },
  {
    name: "Variação percentual",
    method: "Variação relativa: (novo − antigo) ÷ antigo × 100.",
    trap: "Armadilha da base — divida sempre pelo valor ANTIGO, não pelo novo.",
    example:
      "Produção 138 → 149. Variação = (149 − 138) / 138 ≈ 7,97%.",
  },
  {
    name: "Pontos percentuais vs variação em %",
    method:
      "A diferença entre duas percentagens mede-se em PONTOS percentuais. A variação relativa dessa percentagem é outro número.",
    trap: "20% → 25% são +5 pontos percentuais, mas um aumento relativo de 25% (5 / 20).",
    example:
      "Renováveis 28% → 42%. Diferença = 14 p.p. Aumento relativo = 14 / 28 = 50%.",
  },
  {
    name: "Razão",
    method: "Uma quantidade em relação a outra: a ÷ b (escrita a:b ou como fração).",
    trap: "Razão invertida — mantenha a ordem que o enunciado pede (A:B, não B:A).",
    example:
      "PIB A = 20 000, PIB B = 40 000. Razão A:B = 1/2.",
  },
  {
    name: "Per capita / por unidade",
    method: "Total ÷ população (ou contagem).",
    trap: "Uniformize primeiro as unidades (milhões ÷ milhares) antes de dividir.",
    example:
      "Produção 149 GWh, população 10,11 milhões. Per capita ≈ 149 / 10,11 ≈ 14,7 GWh por milhão de habitantes.",
  },
  {
    name: "Armadilha das unidades",
    method:
      "Os cabeçalhos das colunas indicam muitas vezes milhares ou milhões. Converta o valor da tabela antes de o usar como valor absoluto.",
    trap: "Ignorar «milhares» / «milhões» dá um erro de 1 000 ou 1 000 000 vezes.",
    example:
      "A tabela mostra 25 (milhares de toneladas) → valor real = 25 000 toneladas.",
  },
  {
    name: "Números-índice",
    method:
      "Valores reexpressos num período de referência (base = 100). Compare em relação a essa base.",
    trap: "Índice 120 significa +20% face à base — não é um crescimento de 120% e não é comparável entre bases diferentes.",
    example:
      "Índice do ano-base = 100. Índice posterior = 120 → o nível está 20% acima da base.",
  },
  {
    name: "Crescimento composto",
    method: "Crescimento aplicado repetidamente: final = inicial × (1 + r)^n.",
    trap: "Não multiplique a taxa por n e some uma só vez — a capitalização é multiplicativa.",
    example:
      "100 × (1,05)^2 = 100 × 1,1025 = 110,25 (e não 100 + 2×5 = 110).",
  },
];

export default function NumericalReasoningTutorial() {
  return (
    <main lang="pt-PT" className="mx-auto max-w-3xl px-6 py-12">
      <a href="/" className="text-sm text-neutral-500 hover:underline">
        &larr; Voltar aos tópicos
      </a>
      <h1 className="mt-2 text-3xl font-bold">Raciocínio numérico — do zero</h1>

      <p className="mt-3 rounded border border-sky-300 bg-sky-50 p-3 text-sm text-sky-900">
        Aprenda primeiro os tipos de operação e depois pratique sem limite de tempo,
        com soluções passo a passo. Quando estiver pronto, passe aos simulacros
        cronometrados. Os itens aqui são treino no formato EPSO &mdash; não são
        perguntas oficiais do EPSO.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        <a
          href="/mock/numerical?learn=1&difficulty=easy"
          className="rounded bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Exercícios fáceis de aprendizagem &rarr;
        </a>
        <a
          href="/mock/numerical"
          className="rounded border border-neutral-900 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
        >
          Simulacro numérico cronometrado
        </a>
        <a
          href="/reasoning-exam"
          className="rounded border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
        >
          Simulacro completo de raciocínio
        </a>
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Como é o teste</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-neutral-700">
          <li>
            Uma tabela de dados ao estilo do Eurostat; várias perguntas partilham a mesma tabela.
          </li>
          <li>Cinco opções (A&ndash;E). A opção E é muitas vezes &ldquo;Impossível responder&rdquo;, mas nem sempre: nalguns itens é um valor numérico.</li>
          <li>Calculadora no ecrã permitida; cerca de 2 minutos por pergunta (10 perguntas / 20 min).</li>
          <li>Realizado na sua Língua 1 (para si, em regra o português).</li>
          <li>
            Nota mínima: o raciocínio numérico e o abstrato, em conjunto, exigem <strong>10/20</strong>.
          </li>
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">O método base</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-neutral-700">
          <li>Leia o enunciado e identifique a operação antes de tocar na calculadora.</li>
          <li>Encontre as células certas (ano, país, unidade) e fixe-as mentalmente.</li>
          <li>Calcule uma vez; depois verifique se uma armadilha clássica corresponde a alguma opção errada.</li>
          <li>
            Se faltar uma base necessária (população, nível do PIB, taxa de crescimento),
            escolha a opção «Impossível responder» — não invente um número.
          </li>
          <li>Nos exercícios fáceis, revele os passos um a um depois de responder.</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Tipos de operação (ordem para principiantes)</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Domine-os por esta ordem. Os itens difíceis do EPSO costumam encadear duas destas operações, com uma armadilha de unidades ou de dados em falta.
        </p>
        <div className="mt-3 space-y-4">
          {BEGINNER_ORDER.map((op, i) => (
            <div
              key={op.name}
              className="rounded-lg border border-neutral-200 bg-white p-4"
            >
              <h3 className="font-semibold">
                <span className="mr-2 text-neutral-400">{i + 1}.</span>
                {op.name}
              </h3>
              <p className="mt-1 text-sm text-neutral-700">
                <span className="font-medium">Método:</span> {op.method}
              </p>
              <p className="mt-1 text-sm text-amber-900">
                <span className="font-medium">Armadilha:</span> {op.trap}
              </p>
              <p className="mt-2 rounded bg-neutral-50 p-2 font-mono text-xs text-neutral-800">
                {op.example}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Exemplo resolvido — pontos percentuais vs %</h2>
        <div className="mt-3 rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-700">
          <p className="font-medium">Tabela (peso das renováveis na eletricidade, %)</p>
          <div className="mt-2 overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-300">
                  <th className="py-1 pr-4 font-semibold">País</th>
                  <th className="py-1 pr-4 font-semibold">2015</th>
                  <th className="py-1 font-semibold">2021</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-neutral-100">
                  <td className="py-1 pr-4">Portugal</td>
                  <td className="py-1 pr-4">28</td>
                  <td className="py-1">42</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            Enunciado: <em>Em que percentagem aumentou o peso das renováveis em Portugal?</em>
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Identifique a operação: variação relativa, em %, de um valor que já é uma percentagem.</li>
            <li>Diferença = 42 − 28 = 14 pontos percentuais (é a opção-armadilha).</li>
            <li>Variação relativa = 14 ÷ 28 = 0,50 = <strong>50%</strong>.</li>
            <li>Se o enunciado pedisse pontos percentuais, a resposta seria 14.</li>
          </ol>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Como praticar a partir do zero</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-neutral-700">
          <li>Leia este guia uma vez.</li>
          <li>
            Abra os <strong>Exercícios fáceis de aprendizagem</strong> — sem tempo, com passos revelados, sem pontuação.
          </li>
          <li>Use primeiro o banco de perguntas fáceis já guardado; gere novos conjuntos fáceis quando estiver pronto.</li>
          <li>Só depois desligue o modo de aprendizagem para um simulacro curto, cronometrado, de nível fácil/médio.</li>
          <li>Use os testes de exemplo oficiais do EPSO como referência de formato.</li>
        </ol>
      </section>

      <section className="mt-8 rounded-lg border border-neutral-300 bg-neutral-50 p-4">
        <h2 className="text-lg font-semibold">Pratique agora</h2>
        <div className="mt-2 flex flex-wrap gap-3">
          <a
            href="/mock/numerical?learn=1&difficulty=easy"
            className="rounded bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
          >
            Exercícios fáceis de aprendizagem
          </a>
          <a
            href="/mock/numerical"
            className="rounded border border-neutral-900 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
          >
            Simulacro numérico cronometrado
          </a>
        </div>
        <p className="mt-4 text-sm text-neutral-600">Fontes oficiais do EPSO:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-neutral-700">
          <li>
            <a
              className="underline"
              href="https://selection.eu-careers.europa.eu/en/specialists-administrators-ad6-ad9"
              target="_blank"
              rel="noreferrer"
            >
              Testes de exemplo do EPSO para Especialistas (AD6–AD9): raciocínio, domínio e redação
            </a>
          </li>
          <li>
            <a
              className="underline"
              href="https://selection.eu-careers.europa.eu/en/selection-procedure/epso-tests"
              target="_blank"
              rel="noreferrer"
            >
              Visão geral dos testes do EPSO
            </a>
          </li>
        </ul>
      </section>
    </main>
  );
}
