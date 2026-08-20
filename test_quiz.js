// Testes puros de quiz-logic.js -- rodar com `node test_quiz.js`.
// Sem framework externo (mesma convenção de test_calc.js do gerador-orcamento).

const { computeRecommendation, QUESTIONS, RESULTADOS } = require("./quiz-logic.js");

let passed = 0;
let failed = 0;

function assertEqual(actual, expected, label) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed++;
  } else {
    failed++;
    console.error(`FALHOU: ${label}\n  esperado: ${JSON.stringify(expected)}\n  obtido:   ${JSON.stringify(actual)}`);
  }
}

function assertTrue(cond, label) {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`FALHOU: ${label}`);
  }
}

// --- Perfil claro "loja própria": ticket alto, prioridade controle, volume moderado ---
{
  const r = computeRecommendation({
    produto: "ambos",
    ticket: "alto",
    canalAtual: "recomecando",
    volume: "moderado",
    prioridade: "controle",
  });
  assertEqual(r.top, "nuvemshop", "perfil ticket alto + controle -> recomenda Nuvemshop");
}

// --- Perfil claro "venda direta": produto sob encomenda, ticket baixo, já tem audiência, poucas vendas, simplicidade ---
{
  const r = computeRecommendation({
    produto: "personalizado",
    ticket: "baixo",
    canalAtual: "tenho_audiencia",
    volume: "poucas",
    prioridade: "simplicidade",
  });
  assertEqual(r.top, "direct", "perfil baixo volume + simplicidade -> recomenda venda direta");
}

// --- Perfil claro "marketplace": estoque, alto volume, prioridade alcance ---
{
  const r = computeRecommendation({
    produto: "estoque",
    ticket: "medio",
    canalAtual: "so_marketplace",
    volume: "alto",
    prioridade: "alcance",
  });
  assertEqual(r.top, "marketplace", "perfil alto volume + alcance -> recomenda marketplace");
}

// --- Todas as respostas presentes: scores devem ser não-negativos e somar > 0 ---
{
  const r = computeRecommendation({
    produto: "personalizado",
    ticket: "medio",
    canalAtual: "so_marketplace",
    volume: "moderado",
    prioridade: "alcance",
  });
  const total = r.scores.nuvemshop + r.scores.marketplace + r.scores.direct;
  assertTrue(total > 0, "soma dos scores é positiva quando há respostas");
  assertTrue(
    r.scores.nuvemshop >= 0 && r.scores.marketplace >= 0 && r.scores.direct >= 0,
    "nenhum score fica negativo"
  );
}

// --- Respostas parciais (perguntas faltando) não quebram o cálculo ---
{
  const r = computeRecommendation({ prioridade: "controle" });
  assertEqual(r.top, "nuvemshop", "resposta única de maior peso (prioridade) já define o top");
}

// --- Nenhuma resposta -> não deve lançar exceção, resultado determinístico (ordem fixa de empate) ---
{
  const r = computeRecommendation({});
  assertEqual(r.scores, { nuvemshop: 0, marketplace: 0, direct: 0 }, "sem respostas, todos os scores ficam 0");
  assertEqual(r.top, "nuvemshop", "empate total cai no critério de desempate fixo (nuvemshop primeiro)");
  assertEqual(r.secondary, null, "sem pontuação positiva, não há secundária");
}

// --- Valor de resposta inválido/desconhecido é ignorado sem quebrar ---
{
  const r = computeRecommendation({ produto: "valor_que_nao_existe", prioridade: "alcance" });
  assertEqual(r.top, "marketplace", "opção inválida é ignorada, só a válida conta");
}

// --- Todas as 5 perguntas têm exatamente 3 opções e existe RESULTADOS para as 3 categorias ---
{
  assertEqual(QUESTIONS.length, 5, "existem 5 perguntas no quiz");
  for (const q of QUESTIONS) {
    assertEqual(q.opcoes.length, 3, `pergunta '${q.id}' tem 3 opções`);
  }
  assertEqual(Object.keys(RESULTADOS).sort(), ["direct", "marketplace", "nuvemshop"], "existem 3 categorias de resultado");
  for (const key of Object.keys(RESULTADOS)) {
    const r = RESULTADOS[key];
    assertTrue(!!r.titulo && !!r.descricao && !!r.cta && !!r.link, `resultado '${key}' tem todos os campos preenchidos`);
  }
}

// --- Secundária nunca é igual à principal ---
{
  const r = computeRecommendation({
    produto: "ambos",
    ticket: "alto",
    canalAtual: "recomecando",
    volume: "moderado",
    prioridade: "controle",
  });
  assertTrue(r.secondary !== r.top, "categoria secundária é diferente da principal");
}

console.log(`\n${passed} passaram, ${failed} falharam.`);
if (failed > 0) process.exit(1);
