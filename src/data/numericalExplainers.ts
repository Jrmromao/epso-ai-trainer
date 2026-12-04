import type { NumericalType } from "@/lib/numericalType";
import type { QuestionLanguage } from "@/lib/types";

// "Explain it like I'm 12": hand-written, plain-language explanations of every
// idea behind the EPSO numerical tests, with an everyday picture (snowball,
// pizza, recipe...) and one tiny worked example each. Hand-written on purpose:
// the arithmetic in each example is checked by scripts/verify-numerical-explainers.mjs,
// it works offline, it costs no LLM call, and it cannot invent a wrong rule.
// Self-authored teaching material, not official EPSO content.

export type ConceptId =
  | NumericalType
  | "basics"
  | "reverse-percentage"
  | "base-year"
  | "simplify-fraction"
  | "missing-data";

export interface Explainer {
  title: string;
  story: string; // the everyday picture
  steps: string[]; // the method, one short step each
  example: { setup: string; working: string; answer: string };
  trap: string; // the classic mistake, in plain words
  check: string; // a quick way to see whether the answer makes sense
}

export const CONCEPT_ORDER: ConceptId[] = [
  "basics",
  "percentage-change",
  "percentage-points",
  "share-of-total",
  "ratio",
  "simplify-fraction",
  "per-capita",
  "index",
  "unit-trap",
  "reverse-percentage",
  "base-year",
  "compound-growth",
  "missing-data",
];

export const EXPLAINERS: Record<ConceptId, Record<QuestionLanguage, Explainer>> = {
  basics: {
    en: {
      title: "Start here: what a percent is",
      story:
        "'Percent' just means 'out of 100'. If a pizza were cut into 100 tiny slices, 25% would be 25 of those slices. That is a quarter of the pizza.",
      steps: [
        "25% = 25 out of 100 = 25/100 = 0.25 = one quarter.",
        "To find 10% of a number, divide it by 10. To find 1%, divide it by 100.",
        "To find 5%, take half of the 10%.",
        "To turn a percent into a decimal, move the point two places left: 8% = 0.08.",
      ],
      example: {
        setup: "What is 15% of 240?",
        working: "10% of 240 = 24. 5% of 240 = 12 (half of 24). 24 + 12 = 36.",
        answer: "36",
      },
      trap: "Mixing up '15% of 240' with '15 more than 240'. 'Of' means multiply, not add.",
      check: "15% is a bit more than a tenth, so the answer should be a bit more than 24. It is 36.",
    },
    "pt-PT": {
      title: "Comece aqui: o que é uma percentagem",
      story:
        "'Percentagem' quer dizer apenas 'em cada 100'. Se uma pizza fosse cortada em 100 fatias pequenas, 25% seriam 25 dessas fatias. É um quarto da pizza.",
      steps: [
        "25% = 25 em 100 = 25/100 = 0,25 = um quarto.",
        "Para achar 10% de um número, divida-o por 10. Para achar 1%, divida-o por 100.",
        "Para achar 5%, tome metade dos 10%.",
        "Para passar uma percentagem a decimal, desloque a vírgula duas casas para a esquerda: 8% = 0,08.",
      ],
      example: {
        setup: "Quanto é 15% de 240?",
        working: "10% de 240 = 24. 5% de 240 = 12 (metade de 24). 24 + 12 = 36.",
        answer: "36",
      },
      trap: "Confundir '15% de 240' com '240 mais 15'. 'De' quer dizer multiplicar, não somar.",
      check: "15% é um pouco mais de um décimo, por isso o resultado deve ser um pouco mais de 24. É 36.",
    },
  },

  "percentage-change": {
    en: {
      title: "Percentage change (how much did it grow?)",
      story:
        "You had 10 stickers and now you have 12. You got 2 more. To say how big that jump is, compare the 2 with what you HAD at the start: 2 out of 10 is 20%.",
      steps: [
        "Find the change: new number minus old number.",
        "Divide the change by the OLD number (the one you started with).",
        "Multiply by 100 to turn it into a percent.",
      ],
      example: {
        setup: "Solar output went from 138 to 149.",
        working: "Change = 149 − 138 = 11. 11 ÷ 138 = 0.0797. × 100 = 7.97%.",
        answer: "about 8%",
      },
      trap: "Dividing by the NEW number (149). That gives 7.4%, which is wrong. Always divide by where you started.",
      check: "A rise of 11 on a start of 138 is a little under a tenth (13.8 would be 10%). 8% fits.",
    },
    "pt-PT": {
      title: "Variação percentual (quanto cresceu?)",
      story:
        "Tinha 10 autocolantes e agora tem 12. Ganhou 2. Para dizer o tamanho desse salto, compare os 2 com o que TINHA no início: 2 em 10 é 20%.",
      steps: [
        "Calcule a diferença: número novo menos número antigo.",
        "Divida a diferença pelo número ANTIGO (aquele de onde partiu).",
        "Multiplique por 100 para obter a percentagem.",
      ],
      example: {
        setup: "A produção solar passou de 138 para 149.",
        working: "Diferença = 149 − 138 = 11. 11 ÷ 138 = 0,0797. × 100 = 7,97%.",
        answer: "cerca de 8%",
      },
      trap: "Dividir pelo número NOVO (149). Isso dá 7,4%, que está errado. Divida sempre pelo ponto de partida.",
      check: "Uma subida de 11 sobre 138 é um pouco menos de um décimo (13,8 seria 10%). 8% faz sentido.",
    },
  },

  "percentage-points": {
    en: {
      title: "Percentage points vs percent (two different things)",
      story:
        "A phone battery goes from 20% to 25%. On the battery bar it moved 5 steps: that is 5 percentage POINTS. But 5 is a quarter of 20, so the battery grew by 25% of itself. Same move, two different answers.",
      steps: [
        "Percentage points = new percent minus old percent. Just subtract.",
        "Percent change = (new minus old) divided by old, times 100.",
        "Read the question: does it say 'points' or 'by what percentage'?",
      ],
      example: {
        setup: "Renewables were 28% of electricity and are now 42%.",
        working: "Points: 42 − 28 = 14 points. Percent change: 14 ÷ 28 = 0.5 = 50%.",
        answer: "14 points, which is a 50% increase",
      },
      trap: "Answering 14% when the question asks for the percent change (50%), or the other way round.",
      check: "If the start is small, a few points is a big percent change. 14 points on a start of 28 is half of it.",
    },
    "pt-PT": {
      title: "Pontos percentuais vs percentagem (duas coisas diferentes)",
      story:
        "A bateria de um telemóvel passa de 20% para 25%. Na barra avançou 5 degraus: são 5 PONTOS percentuais. Mas 5 é um quarto de 20, por isso a bateria cresceu 25% do que tinha. Mesmo movimento, duas respostas diferentes.",
      steps: [
        "Pontos percentuais = percentagem nova menos percentagem antiga. Basta subtrair.",
        "Variação percentual = (novo menos antigo) dividido pelo antigo, vezes 100.",
        "Leia a pergunta: diz 'pontos' ou 'em que percentagem'?",
      ],
      example: {
        setup: "As renováveis eram 28% da eletricidade e agora são 42%.",
        working: "Pontos: 42 − 28 = 14 pontos. Variação percentual: 14 ÷ 28 = 0,5 = 50%.",
        answer: "14 pontos, o que é um aumento de 50%",
      },
      trap: "Responder 14% quando se pede a variação percentual (50%), ou ao contrário.",
      check: "Se o ponto de partida é pequeno, poucos pontos são uma grande variação percentual. 14 pontos sobre 28 é metade.",
    },
  },

  "share-of-total": {
    en: {
      title: "Share of the total (how big is the slice?)",
      story:
        "A pizza has 8 slices and you ate 2. Your share is 2 out of 8, which is 2 ÷ 8 = 0.25 = 25%. The slice divided by the WHOLE pizza.",
      steps: [
        "Decide what the whole is (the full row or column, not one cell).",
        "Add up the parts if the table does not give the total.",
        "Divide the part by the whole, then multiply by 100.",
      ],
      example: {
        setup: "Solar 24, wind 80, hydro 56. What share is solar?",
        working: "Whole = 24 + 80 + 56 = 160. 24 ÷ 160 = 0.15 = 15%.",
        answer: "15%",
      },
      trap: "Dividing by the wrong total, for example by wind (80) instead of by all three (160).",
      check: "All the shares must add up to 100%: 24/160 + 80/160 + 56/160 = 15% + 50% + 35% = 100%.",
    },
    "pt-PT": {
      title: "Peso no total (que fatia é esta?)",
      story:
        "Uma pizza tem 8 fatias e comeu 2. A sua parte é 2 em 8, ou seja, 2 ÷ 8 = 0,25 = 25%. A fatia dividida pela pizza INTEIRA.",
      steps: [
        "Decida qual é o todo (a linha ou coluna completa, não uma só célula).",
        "Some as partes se a tabela não der o total.",
        "Divida a parte pelo todo e multiplique por 100.",
      ],
      example: {
        setup: "Solar 24, eólica 80, hídrica 56. Que peso tem o solar?",
        working: "Todo = 24 + 80 + 56 = 160. 24 ÷ 160 = 0,15 = 15%.",
        answer: "15%",
      },
      trap: "Dividir pelo total errado, por exemplo pela eólica (80) em vez das três juntas (160).",
      check: "Todas as partes têm de somar 100%: 24/160 + 80/160 + 56/160 = 15% + 50% + 35% = 100%.",
    },
  },

  ratio: {
    en: {
      title: "Ratio (A compared with B)",
      story:
        "A pancake recipe uses 2 cups of flour for every 1 cup of milk. The ratio flour : milk is 2 : 1. The order matters: milk : flour is a different recipe (1 : 2).",
      steps: [
        "Put the first thing the question names on top and the second on the bottom: A ÷ B.",
        "Divide. If you need a fraction, simplify it (see the next card).",
        "Check the order once more before you choose an option.",
      ],
      example: {
        setup: "Country A has a GDP of 20 000 and country B has 40 000. What is the ratio A to B?",
        working: "20 000 ÷ 40 000 = 1/2.",
        answer: "1/2 (A is half of B)",
      },
      trap: "Flipping it. B to A would be 2/1. The question says which one goes first.",
      check: "If A is smaller than B, the ratio A : B must be below 1 (a fraction like 1/2), never above 1.",
    },
    "pt-PT": {
      title: "Razão (A comparado com B)",
      story:
        "Uma receita de panquecas leva 2 chávenas de farinha por cada 1 chávena de leite. A razão farinha : leite é 2 : 1. A ordem importa: leite : farinha é outra receita (1 : 2).",
      steps: [
        "Ponha em cima a primeira coisa que a pergunta nomeia e em baixo a segunda: A ÷ B.",
        "Divida. Se precisar de uma fração, simplifique-a (veja o cartão seguinte).",
        "Confirme a ordem outra vez antes de escolher a opção.",
      ],
      example: {
        setup: "O país A tem um PIB de 20 000 e o país B tem 40 000. Qual é a razão de A para B?",
        working: "20 000 ÷ 40 000 = 1/2.",
        answer: "1/2 (A é metade de B)",
      },
      trap: "Inverter. De B para A seria 2/1. A pergunta diz qual vem primeiro.",
      check: "Se A é menor do que B, a razão A : B tem de ser inferior a 1 (uma fração como 1/2), nunca superior.",
    },
  },

  "simplify-fraction": {
    en: {
      title: "Simplifying a fraction exactly (never round first)",
      story:
        "A cake is cut into 9 pieces and you take 6. That is 6/9. But 3 pieces make one 'big slice', so it is the same as 2/3. You divide top and bottom by the biggest number that fits into both.",
      steps: [
        "If the numbers have decimals, multiply top and bottom by 10 (or 100) until both are whole numbers.",
        "Find the biggest whole number that divides both exactly (the 'greatest common divisor').",
        "Divide top and bottom by it. Nothing more can be divided out now.",
        "Never round the table numbers first. That changes the answer.",
      ],
      example: {
        setup: "Sweden 14.8 and Austria 12.6. What is the ratio Sweden : Austria as a fraction?",
        working: "× 10 gives 148/126. The biggest number that fits both is 2. 148 ÷ 2 = 74 and 126 ÷ 2 = 63.",
        answer: "74/63",
      },
      trap: "Rounding 14.8 to 14 and 12.6 to 12 first. That gives 7/6, which is NOT the same as 74/63.",
      check: "Divide top by bottom on a calculator: 74 ÷ 63 = 1.1746 and 14.8 ÷ 12.6 = 1.1746. They must match.",
    },
    "pt-PT": {
      title: "Simplificar uma fração com exatidão (nunca arredondar antes)",
      story:
        "Um bolo é cortado em 9 pedaços e você leva 6. É 6/9. Mas 3 pedaços formam uma 'fatia grande', por isso é o mesmo que 2/3. Divide-se cima e baixo pelo maior número que cabe em ambos.",
      steps: [
        "Se os números têm decimais, multiplique cima e baixo por 10 (ou 100) até ficarem inteiros.",
        "Procure o maior número inteiro que divide ambos exatamente (o 'máximo divisor comum').",
        "Divida cima e baixo por ele. Já não há mais nada para dividir.",
        "Nunca arredonde primeiro os números da tabela. Isso muda a resposta.",
      ],
      example: {
        setup: "Suécia 14,8 e Áustria 12,6. Qual é a razão Suécia : Áustria em fração?",
        working: "× 10 dá 148/126. O maior número que cabe em ambos é 2. 148 ÷ 2 = 74 e 126 ÷ 2 = 63.",
        answer: "74/63",
      },
      trap: "Arredondar 14,8 para 14 e 12,6 para 12 primeiro. Dá 7/6, que NÃO é igual a 74/63.",
      check: "Divida cima por baixo na calculadora: 74 ÷ 63 = 1,1746 e 14,8 ÷ 12,6 = 1,1746. Têm de coincidir.",
    },
  },

  "per-capita": {
    en: {
      title: "Per person (per capita)",
      story:
        "A pizza is shared by 4 friends. Each gets the total divided by the number of people. 'Per capita' is just Latin for 'per head'.",
      steps: [
        "Take the total.",
        "Divide it by the number of people.",
        "Before dividing, make both numbers use the same unit (millions with millions).",
      ],
      example: {
        setup: "150 GWh of solar power for a population of 10 million people.",
        working: "150 ÷ 10 = 15.",
        answer: "15 GWh per million people",
      },
      trap: "Dividing millions by thousands without converting. The answer is then 1 000 times too big or too small.",
      check: "A bigger population must give a smaller amount per person if the total stays the same.",
    },
    "pt-PT": {
      title: "Por pessoa (per capita)",
      story:
        "Uma pizza é partilhada por 4 amigos. Cada um recebe o total dividido pelo número de pessoas. 'Per capita' é latim para 'por cabeça'.",
      steps: [
        "Pegue no total.",
        "Divida-o pelo número de pessoas.",
        "Antes de dividir, ponha os dois números na mesma unidade (milhões com milhões).",
      ],
      example: {
        setup: "150 GWh de energia solar para uma população de 10 milhões de pessoas.",
        working: "150 ÷ 10 = 15.",
        answer: "15 GWh por milhão de pessoas",
      },
      trap: "Dividir milhões por milhares sem converter. O resultado fica 1 000 vezes maior ou menor.",
      check: "Uma população maior tem de dar menos por pessoa se o total for o mesmo.",
    },
  },

  index: {
    en: {
      title: "Index numbers (a starting line equal to 100)",
      story:
        "Say your height at age 10 is the starting line and we call it 100. At 12 your index is 120. That means you are 20% taller than at 10. The index is a scoreboard that always starts at 100.",
      steps: [
        "Index 100 is the starting year. Every other number is 'compared with that year'.",
        "Index minus 100 gives the percent change from the start: 120 means +20%.",
        "To compare two later years, use the percent-change method between those two index values.",
      ],
      example: {
        setup: "Index 100 in 2015, 120 in 2018 and 150 in 2021. How much did it rise from 2018 to 2021?",
        working: "Change = 150 − 120 = 30. 30 ÷ 120 = 0.25 = 25%.",
        answer: "25% (not 30%)",
      },
      trap: "Saying 'index 120 means it grew by 120%' (it grew 20%), or saying 150 − 120 = 30% (30 points, but 25% change).",
      check: "Index 100 always means 'no change since the start'.",
    },
    "pt-PT": {
      title: "Números-índice (uma linha de partida igual a 100)",
      story:
        "Digamos que a sua altura aos 10 anos é a linha de partida e lhe chamamos 100. Aos 12 o seu índice é 120. Quer dizer que está 20% mais alto do que aos 10. O índice é um marcador que começa sempre em 100.",
      steps: [
        "O índice 100 é o ano de partida. Os outros números comparam-se com esse ano.",
        "Índice menos 100 dá a variação percentual desde o início: 120 significa +20%.",
        "Para comparar dois anos posteriores, use o método da variação percentual entre esses dois valores do índice.",
      ],
      example: {
        setup: "Índice 100 em 2015, 120 em 2018 e 150 em 2021. Quanto subiu de 2018 para 2021?",
        working: "Diferença = 150 − 120 = 30. 30 ÷ 120 = 0,25 = 25%.",
        answer: "25% (e não 30%)",
      },
      trap: "Dizer 'índice 120 quer dizer que cresceu 120%' (cresceu 20%), ou dizer que 150 − 120 = 30% (são 30 pontos, mas 25% de variação).",
      check: "Índice 100 quer sempre dizer 'sem alteração desde o início'.",
    },
  },

  "unit-trap": {
    en: {
      title: "The units trap (thousands and millions)",
      story:
        "A shop sells eggs in boxes of 1 000. If the table says '25 boxes', there are 25 × 1 000 = 25 000 eggs. A heading that says 'thousands' means every number in that column is a box of 1 000.",
      steps: [
        "Read the column heading and the caption before you read any number.",
        "If it says 'thousands', multiply by 1 000. If 'millions', multiply by 1 000 000.",
        "Make sure two numbers you combine use the same unit.",
      ],
      example: {
        setup: "A table in 'thousand tonnes' shows 25.",
        working: "25 × 1 000 = 25 000 tonnes.",
        answer: "25 000 tonnes",
      },
      trap: "Ignoring the heading. The answer is then off by a factor of 1 000 (or 1 000 000).",
      check: "Ask: is this amount believable in real life? 25 tonnes of national output is tiny, 25 000 is sensible.",
    },
    "pt-PT": {
      title: "A armadilha das unidades (milhares e milhões)",
      story:
        "Uma loja vende ovos em caixas de 1 000. Se a tabela diz '25 caixas', há 25 × 1 000 = 25 000 ovos. Um cabeçalho que diz 'milhares' quer dizer que cada número dessa coluna é uma caixa de 1 000.",
      steps: [
        "Leia o cabeçalho da coluna e a legenda antes de ler qualquer número.",
        "Se diz 'milhares', multiplique por 1 000. Se diz 'milhões', multiplique por 1 000 000.",
        "Garanta que dois números que combina usam a mesma unidade.",
      ],
      example: {
        setup: "Uma tabela em 'milhares de toneladas' mostra 25.",
        working: "25 × 1 000 = 25 000 toneladas.",
        answer: "25 000 toneladas",
      },
      trap: "Ignorar o cabeçalho. O resultado fica errado por um fator de 1 000 (ou 1 000 000).",
      check: "Pergunte: esta quantidade é credível na vida real? 25 toneladas de produção nacional é pouquíssimo, 25 000 faz sentido.",
    },
  },

  "reverse-percentage": {
    en: {
      title: "Going backwards: the price BEFORE the rise",
      story:
        "A game costs 120 after a 20% price rise. The new price is the old price plus a fifth, so it is 1.2 times the old price. To undo 'times 1.2' you divide by 1.2.",
      steps: [
        "Turn the percent into a multiplier: +20% = 1.20, −20% = 0.80.",
        "A rise already happened, so the number you see = old number × multiplier.",
        "To go back to the old number, divide by the multiplier.",
      ],
      example: {
        setup: "Costs rose 15% to 1 044.1. What were they before?",
        working: "Multiplier = 1.15. 1 044.1 ÷ 1.15 = 907.91.",
        answer: "907.91",
      },
      trap: "Taking 20% OFF the new price. 120 − 20% = 96, but the old price was 100. The 20% was of the OLD price, not the new one.",
      check: "Put it forward again: 907.91 × 1.15 = 1 044.1. If you get the starting number, you are right.",
    },
    "pt-PT": {
      title: "Voltar atrás: o preço ANTES do aumento",
      story:
        "Um jogo custa 120 depois de um aumento de 20%. O preço novo é o preço antigo mais um quinto, ou seja, 1,2 vezes o preço antigo. Para desfazer 'vezes 1,2' divide-se por 1,2.",
      steps: [
        "Transforme a percentagem num multiplicador: +20% = 1,20, −20% = 0,80.",
        "O aumento já aconteceu, por isso o número que vê = número antigo × multiplicador.",
        "Para voltar ao número antigo, divida pelo multiplicador.",
      ],
      example: {
        setup: "Os custos subiram 15% até 1 044,1. Quanto eram antes?",
        working: "Multiplicador = 1,15. 1 044,1 ÷ 1,15 = 907,91.",
        answer: "907,91",
      },
      trap: "Tirar 20% ao preço NOVO. 120 − 20% = 96, mas o preço antigo era 100. Os 20% eram do preço ANTIGO, não do novo.",
      check: "Faça o caminho de ida: 907,91 × 1,15 = 1 044,1. Se voltar ao número de partida, está certo.",
    },
  },

  "base-year": {
    en: {
      title: "Which year is the number from? (go up or go down)",
      story:
        "Picture a staircase from 2015 up to 2020. A growth rate says how much higher the 2020 step is than the 2015 step. Standing on 2015 you go UP: multiply by 1.05. Standing on 2020 you go DOWN to reach 2015: divide by 1.05.",
      steps: [
        "Read the stem: which two years does the growth rate connect?",
        "Look at the table column or row: which of those years is your number from?",
        "From the EARLIER year to the later one, multiply by (1 + rate). From the LATER year back to the earlier one, divide by (1 + rate).",
        "Never multiply again onto a number that already is the later year.",
      ],
      example: {
        setup: "Spending grew 5% between 2015 and 2020. The table says 21 for 2020. What was 2015?",
        working: "2020 is the later year, so go down: 21 ÷ 1.05 = 20.",
        answer: "20",
      },
      trap: "Multiplying the 2020 number by 1.05. That gives 22.05, a number for a year that is not even in the question.",
      check: "A growing quantity is smaller in the earlier year. If your 2015 answer is bigger than the 2020 number, something is wrong.",
    },
    "pt-PT": {
      title: "De que ano é o número? (subir ou descer)",
      story:
        "Imagine uma escada de 2015 até 2020. A taxa de crescimento diz quanto o degrau de 2020 é mais alto do que o de 2015. Em 2015 você SOBE: multiplica por 1,05. Em 2020, para chegar a 2015, DESCE: divide por 1,05.",
      steps: [
        "Leia o enunciado: que dois anos liga a taxa de crescimento?",
        "Veja a coluna ou linha da tabela: de qual desses anos é o seu número?",
        "Do ano ANTERIOR para o posterior, multiplique por (1 + taxa). Do ano POSTERIOR de volta ao anterior, divida por (1 + taxa).",
        "Nunca multiplique outra vez um número que já é do ano posterior.",
      ],
      example: {
        setup: "A despesa cresceu 5% entre 2015 e 2020. A tabela diz 21 para 2020. Quanto era em 2015?",
        working: "2020 é o ano posterior, por isso desce-se: 21 ÷ 1,05 = 20.",
        answer: "20",
      },
      trap: "Multiplicar o número de 2020 por 1,05. Dá 22,05, um valor para um ano que nem está na pergunta.",
      check: "Uma quantidade que cresce é menor no ano anterior. Se o seu resultado de 2015 for maior do que o número de 2020, há um erro.",
    },
  },

  "compound-growth": {
    en: {
      title: "Compound growth (the snowball)",
      story:
        "Roll a snowball down a hill. Each turn it grows by 5% of its CURRENT size. As the ball gets bigger, 5% of it is more snow than before, so it grows faster and faster. Growth piles on top of growth.",
      steps: [
        "Turn the rate into a multiplier: +5% = 1.05.",
        "One year: multiply by 1.05. Two years: multiply by 1.05 twice. n years: multiply n times.",
        "On the calculator type: start × 1.05 xʸ n.",
        "Do not add 5% + 5%. Every year you take 5% of a bigger ball.",
      ],
      example: {
        setup: "A snowball of 100 grows 5% a year for 2 years.",
        working: "Year 1: 100 × 1.05 = 105. Year 2: 105 × 1.05 = 110.25.",
        answer: "110.25 (not 110)",
      },
      trap: "Adding the rates (100 + 5 + 5 = 110). The missing 0.25 is the growth on last year's growth.",
      check: "Compound growth always ends a little higher than simple adding when the rate is positive.",
    },
    "pt-PT": {
      title: "Crescimento composto (a bola de neve)",
      story:
        "Faça rolar uma bola de neve por uma encosta. A cada volta cresce 5% do seu tamanho ATUAL. À medida que a bola aumenta, 5% dela é mais neve do que antes, por isso cresce cada vez mais depressa. O crescimento acumula-se sobre o crescimento.",
      steps: [
        "Transforme a taxa num multiplicador: +5% = 1,05.",
        "Um ano: multiplique por 1,05. Dois anos: multiplique por 1,05 duas vezes. n anos: n vezes.",
        "Na calculadora escreva: início × 1,05 xʸ n.",
        "Não some 5% + 5%. Todos os anos toma 5% de uma bola maior.",
      ],
      example: {
        setup: "Uma bola de neve de 100 cresce 5% ao ano durante 2 anos.",
        working: "Ano 1: 100 × 1,05 = 105. Ano 2: 105 × 1,05 = 110,25.",
        answer: "110,25 (e não 110)",
      },
      trap: "Somar as taxas (100 + 5 + 5 = 110). Os 0,25 em falta são o crescimento sobre o crescimento do ano anterior.",
      check: "Com taxa positiva, o crescimento composto acaba sempre um pouco acima da soma simples.",
    },
  },

  "missing-data": {
    en: {
      title: "'Cannot be determined' (a missing ingredient)",
      story:
        "A recipe says 'use 20% sugar' but never says how big the cake is. You cannot say how many spoons of sugar. The answer is 'cannot be determined' only when an ingredient is truly missing.",
      steps: [
        "Write down what the question needs (for example, the number of people).",
        "Search the whole table and the stem for it, including other columns you could use to work it out.",
        "If it is really not there, choose 'Cannot be determined'. Do not invent a number.",
        "If you CAN work it out, the exact answer must be one of the other options.",
      ],
      example: {
        setup: "The table gives the urban share in 2010 (54%) and 2020 (56%), but no total population. How many more people lived in cities?",
        working: "People = total population × share. The total is missing for both years.",
        answer: "Cannot be determined",
      },
      trap: "Picking 'Cannot be determined' just because the calculation is long, or because your number is not among the options (check your arithmetic instead).",
      check: "Ask: if someone gave me one extra number, could I finish? If yes, that number is what is missing.",
    },
    "pt-PT": {
      title: "'Impossível responder' (falta um ingrediente)",
      story:
        "Uma receita diz 'use 20% de açúcar' mas nunca diz o tamanho do bolo. Não se pode saber quantas colheres de açúcar. A resposta é 'impossível responder' só quando falta mesmo um ingrediente.",
      steps: [
        "Escreva o que a pergunta precisa (por exemplo, o número de pessoas).",
        "Procure em toda a tabela e no enunciado, incluindo outras colunas que permitam calculá-lo.",
        "Se realmente não está lá, escolha 'Impossível responder'. Não invente um número.",
        "Se o PUDER calcular, a resposta exata tem de estar numa das outras opções.",
      ],
      example: {
        setup: "A tabela dá a parte urbana em 2010 (54%) e 2020 (56%), mas não a população total. Quantas pessoas mais viviam nas cidades?",
        working: "Pessoas = população total × parte urbana. O total falta nos dois anos.",
        answer: "Impossível responder",
      },
      trap: "Escolher 'Impossível responder' só porque a conta é comprida, ou porque o seu número não está nas opções (reveja antes a aritmética).",
      check: "Pergunte: se me dessem mais um número, conseguia acabar? Se sim, esse número é o que falta.",
    },
  },
};
