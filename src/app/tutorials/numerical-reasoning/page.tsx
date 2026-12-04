import type { Metadata } from "next";
import ExplainSimply from "@/components/ExplainSimply";
import { CONCEPT_ORDER } from "@/data/numericalExplainers";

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

interface MathBasic {
  name: string;
  rules: string[];
  example: string;
  trap: string;
}

const MATH_BASICS: MathBasic[] = [
  {
    name: "Percentagens",
    rules: [
      "x% de N = N × x ÷ 100.",
      "Atalhos: 10% = N ÷ 10; 5% = metade de 10%; 1% = N ÷ 100.",
      "Aumentar x%: multiplique por (1 + x/100). Diminuir x%: multiplique por (1 − x/100).",
    ],
    example:
      "15% de 240 = 10% (24) + 5% (12) = 36. Aumentar 80 em 25%: 80 × 1,25 = 100.",
    trap: "+20% e depois −20% não volta ao valor inicial: 100 → 120 → 96.",
  },
  {
    name: "Frações, decimais e percentagens",
    rules: [
      "Fração → decimal: numerador ÷ denominador. Decimal → %: multiplique por 100.",
      "Decore as equivalências: 1/2 = 0,5 = 50%; 1/4 = 0,25 = 25%; 3/4 = 0,75 = 75%; 1/5 = 0,2 = 20%; 1/8 = 0,125 = 12,5%; 1/3 ≈ 0,333 ≈ 33,3%.",
    ],
    example: "3/8 = 3 × 0,125 = 0,375 = 37,5%.",
    trap: "Não confunda 1/3 com 30%: 1/3 ≈ 33,3%.",
  },
  {
    name: "Regra de três simples",
    rules: [
      "Direta (mais → mais): a/b = c/x, logo x = b × c ÷ a.",
      "Inversa (mais → menos, por exemplo trabalhadores e dias): o produto mantém-se constante.",
    ],
    example:
      "3 kg custam 4,50 €; 5 kg custam 4,50 × 5 ÷ 3 = 7,50 €. Inversa: 4 operários demoram 6 dias; 3 operários demoram 4 × 6 ÷ 3 = 8 dias.",
    trap: "Antes de calcular, decida se a relação é direta ou inversa.",
  },
  {
    name: "Médias",
    rules: [
      "Média simples = soma dos valores ÷ número de valores.",
      "Média ponderada = soma(valor × peso) ÷ soma dos pesos.",
    ],
    example:
      "Notas 12, 14 e 18: (12 + 14 + 18) ÷ 3 ≈ 14,67. Ponderada: 10 pessoas com média 20 e 30 pessoas com média 40 → (10×20 + 30×40) ÷ 40 = 35 (e não 30).",
    trap: "Não faça a média de duas médias se os grupos têm tamanhos diferentes.",
  },
  {
    name: "Milhares, milhões e potências de 10",
    rules: [
      "1 milhar = 1 000 = 10³; 1 milhão = 1 000 000 = 10⁶.",
      "Multiplicar por 10ⁿ desloca a vírgula n casas para a direita; dividir desloca-a para a esquerda.",
      "Em português europeu, mil milhões = 10⁹ (o «billion» inglês) e bilião = 10¹².",
    ],
    example: "2,5 milhões = 2 500 000. 3,2 mil milhões = 3 200 000 000.",
    trap: "«Billion» em inglês (10⁹) não é «bilião» em português (10¹²). Confirme sempre a unidade do cabeçalho.",
  },
  {
    name: "Arredondamento e estimativa",
    rules: [
      "Arredonde só no fim; arredondar a meio do cálculo acumula erro.",
      "Estime primeiro com números redondos para eliminar opções claramente erradas.",
    ],
    example:
      "149 ÷ 138: 138 é perto de 140 e 149 é perto de 150, logo a razão é ligeiramente acima de 1,07. O valor exato 1,0797 confirma-o.",
    trap: "Quando duas opções diferem pouco, use o valor exato da calculadora, não a estimativa.",
  },
  {
    name: "Escrita de números em português",
    rules: [
      "Vírgula como separador decimal (3,5) e espaço nos milhares (12 500).",
      "Na calculadora do ecrã pode escrever a vírgula; o teclado português também funciona.",
    ],
    example: "12 500,75 = doze mil e quinhentos vírgula setenta e cinco.",
    trap: "Não leia 1,250 como mil duzentos e cinquenta: em português é 1,25.",
  },
];

const COMPOUND_STEPS: MathBasic[] = [
  {
    name: "Valor final após n anos",
    rules: [
      "Fórmula: final = inicial × (1 + r)ⁿ, com r em decimal (3% → 0,03; 3,5% → 0,035).",
      "n é o número de intervalos entre anos, não o número de anos listados: de 2020 a 2025, n = 5.",
      "Para descer, use (1 − r)ⁿ.",
    ],
    example:
      "1 000 a 3% durante 5 anos: 1 000 × 1,03⁵ = 1 000 × 1,1593 ≈ 1 159,27. Descida: 200 com −10% ao ano durante 3 anos = 200 × 0,9³ = 200 × 0,729 = 145,8.",
    trap: "Não calcule 1 000 × (1 + 5 × 0,03) = 1 150. Isso é juro simples e dá menos do que o composto.",
  },
  {
    name: "Variação total em %",
    rules: [
      "Variação total = (1 + r)ⁿ − 1, depois × 100.",
      "Não é n × r. Os anos seguintes crescem sobre um valor já aumentado.",
    ],
    example:
      "3% ao ano durante 5 anos: 1,03⁵ − 1 ≈ 0,1593, ou seja, +15,93% (e não +15%).",
    trap: "Nos itens do EPSO, uma opção errada costuma ser exatamente n × r.",
  },
  {
    name: "Valor inicial a partir do final",
    rules: [
      "Inverta a fórmula: inicial = final ÷ (1 + r)ⁿ.",
    ],
    example: "Valor final 1 159,27, com 3% durante 5 anos: 1 159,27 ÷ 1,03⁵ ≈ 1 000.",
    trap: "Não subtraia a variação total do valor final (final × (1 − 0,1593) dá 974,6, que está errado).",
  },
  {
    name: "Taxa média anual",
    rules: [
      "Taxa anual = (final ÷ inicial)^(1/n) − 1.",
      "Para n = 2, use a tecla √: √(final ÷ inicial) − 1.",
    ],
    example: "100 → 121 em 2 anos: 121 ÷ 100 = 1,21; √1,21 = 1,1; taxa = 10% ao ano.",
    trap: "Não divida a variação total por n. Com +21% em 2 anos, 21 ÷ 2 = 10,5% está errado.",
  },
  {
    name: "Taxas diferentes em cada ano",
    rules: [
      "Multiplique os fatores de cada ano: inicial × (1 + r₁) × (1 + r₂) × (1 + r₃)…",
      "Não some nem faça a média das taxas.",
    ],
    example:
      "+50% e depois −50%: 100 × 1,5 × 0,5 = 75, ou seja, −25% no total (e não 0%).",
    trap: "A média aritmética das taxas anuais não é a taxa composta.",
  },
  {
    name: "Regra dos 72 (estimativa)",
    rules: [
      "Tempo aproximado para duplicar ≈ 72 ÷ taxa (em %). Serve só para estimar e eliminar opções.",
    ],
    example: "A 6% ao ano: 72 ÷ 6 = 12 anos. Confirmação: 1,06¹² ≈ 2,01.",
    trap: "É uma aproximação. Quando as opções são próximas, calcule a potência na calculadora.",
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
        <h2 className="text-xl font-semibold">Explicado de forma simples (como se tivesse 12 anos)</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Há muito tempo que não faz contas? Comece aqui. Cada ideia tem uma imagem do dia a dia (pizza, receita, bola de neve), um exemplo pequeno e a armadilha mais comum. Abra um cartão de cada vez.
        </p>
        <div className="mt-3 space-y-2">
          {CONCEPT_ORDER.map((c, i) => (
            <ExplainSimply key={c} concept={c} language="pt-PT" open={i === 0} />
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Matemática básica de que precisa</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Revise estes fundamentos antes dos tipos de operação. Chega o nível do ensino básico, mas tem de ser rápido e sem erros de unidades.
        </p>
        <div className="mt-3 space-y-4">
          {MATH_BASICS.map((m, i) => (
            <div
              key={m.name}
              className="rounded-lg border border-neutral-200 bg-white p-4"
            >
              <h3 className="font-semibold">
                <span className="mr-2 text-neutral-400">{i + 1}.</span>
                {m.name}
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-neutral-700">
                {m.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-2 rounded bg-neutral-50 p-2 font-mono text-xs text-neutral-800">
                Exemplo: {m.example}
              </p>
              <p className="mt-2 text-sm text-amber-900">
                <span className="font-medium">Armadilha:</span> {m.trap}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Acumular ao longo de anos (potências)</h2>
        <p className="mt-2 text-sm text-neutral-600">
          Quando um valor cresce ou desce a uma taxa fixa durante vários anos, o cálculo usa potências. Na calculadora do ecrã, escreva por exemplo{" "}
          <span className="font-mono">1000 × 1,03 xʸ 5 =</span>. A tecla <span className="font-mono">xʸ</span> insere a potência e <span className="font-mono">√</span> a raiz quadrada.
        </p>
        <div className="mt-3 space-y-4">
          {COMPOUND_STEPS.map((m, i) => (
            <div
              key={m.name}
              className="rounded-lg border border-neutral-200 bg-white p-4"
            >
              <h3 className="font-semibold">
                <span className="mr-2 text-neutral-400">{i + 1}.</span>
                {m.name}
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-neutral-700">
                {m.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-2 rounded bg-neutral-50 p-2 font-mono text-xs text-neutral-800">
                Exemplo: {m.example}
              </p>
              <p className="mt-2 text-sm text-amber-900">
                <span className="font-medium">Armadilha:</span> {m.trap}
              </p>
            </div>
          ))}
        </div>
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
