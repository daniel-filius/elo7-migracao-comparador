// Motor puro de recomendação do comparador pós-Elo7.
// Sem dependências, roda igual no browser (via <script>) e no Node (module.exports)
// para poder ser testado com `node test_quiz.js` sem servidor.

const OPTIONS = {
  produto: {
    personalizado: { direct: 1 },
    estoque: { marketplace: 1, nuvemshop: 1 },
    ambos: { nuvemshop: 1 },
  },
  ticket: {
    baixo: { direct: 1 }, // até R$50
    medio: { nuvemshop: 1 }, // R$50-150
    alto: { nuvemshop: 2 }, // acima de R$150
  },
  canalAtual: {
    so_marketplace: { marketplace: 1 },
    tenho_audiencia: { direct: 2 },
    recomecando: { nuvemshop: 1 },
  },
  volume: {
    poucas: { direct: 1 }, // até 10/mês
    moderado: { nuvemshop: 2 }, // 10-50/mês
    alto: { marketplace: 2 }, // 50+/mês
  },
  prioridade: {
    controle: { nuvemshop: 3 }, // loja própria, marca, domínio
    simplicidade: { direct: 3 }, // sem custo fixo, do jeito que já funciona
    alcance: { marketplace: 3 }, // máximo tráfego/descoberta
  },
};

const QUESTIONS = [
  {
    id: "produto",
    texto: "Que tipo de produto você vende?",
    opcoes: [
      { valor: "personalizado", label: "Feito sob encomenda / personalizado" },
      { valor: "estoque", label: "Pronta entrega, tenho estoque" },
      { valor: "ambos", label: "Um pouco dos dois" },
    ],
  },
  {
    id: "ticket",
    texto: "Qual seu ticket médio por venda?",
    opcoes: [
      { valor: "baixo", label: "Até R$ 50" },
      { valor: "medio", label: "R$ 50 a R$ 150" },
      { valor: "alto", label: "Acima de R$ 150" },
    ],
  },
  {
    id: "canalAtual",
    texto: "Como você vende hoje (ou vendia antes do Elo7 fechar)?",
    opcoes: [
      { valor: "so_marketplace", label: "Só pelo marketplace, sem Instagram/WhatsApp forte" },
      { valor: "tenho_audiencia", label: "Já tenho Instagram/WhatsApp com clientes fiéis" },
      { valor: "recomecando", label: "Estou recomeçando do zero" },
    ],
  },
  {
    id: "volume",
    texto: "Quantas vendas por mês você espera ou já tinha?",
    opcoes: [
      { valor: "poucas", label: "Até 10 por mês" },
      { valor: "moderado", label: "De 10 a 50 por mês" },
      { valor: "alto", label: "Mais de 50 por mês" },
    ],
  },
  {
    id: "prioridade",
    texto: "O que é mais importante pra você agora?",
    opcoes: [
      { valor: "controle", label: "Ter minha própria loja, com marca e domínio" },
      { valor: "simplicidade", label: "Simplicidade, continuar do jeito que já funciona, sem custo fixo" },
      { valor: "alcance", label: "Máximo alcance possível pra quem está procurando" },
    ],
  },
];

const RESULTADOS = {
  nuvemshop: {
    titulo: "Loja própria (Nuvemshop)",
    descricao:
      "Pelo seu perfil, vale a pena montar sua própria loja online, com marca, domínio e catálogo permanente " +
      "— sem depender de um marketplace fechar de novo e levar seu histórico junto. A Nuvemshop é a opção " +
      "mais usada por quem migrou do Elo7 nesse perfil (ticket médio maior, quer controle da marca).",
    cta: "Criar minha loja na Nuvemshop",
    // Substituir por link de afiliado assim que o link exclusivo do painel de parceiros for
    // recuperado (cadastro em partners.nuvemshop.com.br já feito, ver DEPLOY.md).
    link: "https://www.nuvemshop.com.br/",
  },
  marketplace: {
    titulo: "Marketplace grande (Mercado Livre / Shopee)",
    descricao:
      "Pelo seu perfil (alto volume, prioridade em alcance), o mais rápido é listar seus produtos num " +
      "marketplace já estabelecido e com tráfego garantido, mesmo abrindo mão de parte do controle de marca. " +
      "Mercado Livre e Shopee são os que mais artesãos migraram para volume/descoberta.",
    cta: "Ver como vender no Mercado Livre",
    link: "https://vendedor.mercadolivre.com.br/",
  },
  direct: {
    titulo: "Venda direta (Instagram + WhatsApp Business)",
    descricao:
      "Pelo seu perfil (baixo volume, produto sob encomenda, prioridade em simplicidade), você não precisa de " +
      "uma plataforma nova agora — o mais rápido é organizar catálogo e atendimento direto pelo Instagram " +
      "Shopping e WhatsApp Business, sem mensalidade nenhuma.",
    cta: "Ver como configurar o WhatsApp Business",
    link: "https://www.whatsapp.com/business",
  },
};

/**
 * @param {Record<string,string>} answers - ex: {produto:"personalizado", ticket:"baixo", ...}
 * @returns {{scores: Record<string,number>, top: string, secondary: string|null}}
 */
function computeRecommendation(answers) {
  const scores = { nuvemshop: 0, marketplace: 0, direct: 0 };

  for (const [questionId, chosenValue] of Object.entries(answers)) {
    const questionOptions = OPTIONS[questionId];
    if (!questionOptions) continue;
    const points = questionOptions[chosenValue];
    if (!points) continue;
    for (const [category, value] of Object.entries(points)) {
      scores[category] += value;
    }
  }

  // Desempate estável: ordena por pontuação desc, categoria como critério secundário
  // fixo (nuvemshop > marketplace > direct) só pra ter resultado determinístico em
  // empate exato -- na prática o peso das perguntas raramente empata as 3.
  const order = ["nuvemshop", "marketplace", "direct"];
  const ranked = [...order].sort((a, b) => scores[b] - scores[a]);

  return {
    scores,
    top: ranked[0],
    secondary: ranked[1] && scores[ranked[1]] > 0 ? ranked[1] : null,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { QUESTIONS, RESULTADOS, computeRecommendation, OPTIONS };
}
