# Deploy — Comparador Interativo Pós-Elo7 (elo7-migracao-comparador)

Site 100% estático (`index.html` + `quiz-logic.js`). Sem backend, sem build step, sem cadastro do
usuário final. Custo R$ 0 em GitHub Pages.

## Status: NO AR (deploy em 2026-08-20)

- **URL pública:** https://daniel-filius.github.io/elo7-migracao-comparador/
- **Repo:** `daniel-filius/elo7-migracao-comparador`, branch `main`, root.

## O que foi construído

- `quiz-logic.js` — motor puro de recomendação (sem dependências, roda igual no browser e no
  Node). 5 perguntas com pontuação ponderada em 3 categorias (`nuvemshop`, `marketplace`,
  `direct`), desempate determinístico. Testado via `test_quiz.js` (21 asserts, `node
  test_quiz.js` — todos passam) cobrindo perfis claros de cada categoria, respostas parciais,
  valores inválidos e ausência total de resposta.
- `index.html` — UI: 5 perguntas em sequência (com botão Voltar), barra de progresso,
  tela de resultado com recomendação principal + menção à secundária (quando houver), CTA de
  saída para a plataforma recomendada. Testado end-to-end via `browser-agent`
  (`/api/browser/actions`): 3 combinações de resposta levando a cada uma das 3 categorias
  (Nuvemshop, marketplace, venda direta), navegação "Voltar" confirmada, clique no CTA final
  confirmado disparando o evento de tracking correto.
- Testado localmente: `python3 -m http.server` → HTTP 200 em todos os assets (`index.html`,
  `quiz-logic.js`, os 5 `.gif` de tracking); confirmado também via WebFetch externo pós-deploy
  (não apenas rede local).
- Deploy: repo público `daniel-filius/elo7-migracao-comparador` criado via `gh` CLI, GitHub
  Pages ativado (branch `main`/root), build concluído, HTTP 200 confirmado. Topics + homepage
  do repo configurados para descoberta.

## Tracking de eventos (mesmo padrão de `gerador-orcamento-autonomo-informal`)

Pivot do brief original ("redirect de saída via endpoint FastAPI próprio no NAS"): **confirmado
inviável** (mesmo achado documentado em `context/ventures.md` § "NAS/control-panel não é
publicamente exposto" — sem Tailscale/túnel/porta pública, um endpoint lá não é alcançável por
visitantes reais). Substituído por pixels de tracking próprios (`.gif` 1×1 no mesmo repo):

- `evt-quiz-iniciado.gif` — disparado ao carregar a página.
- `evt-quiz-concluido.gif` — disparado ao chegar na tela de resultado (proxy de "quiz completo").
- `evt-clique-saida-{nuvemshop,marketplace,direct}.gif` — disparado no clique do CTA de saída,
  um arquivo por categoria (permite medir separadamente qual recomendação gera mais cliques).

Leitura via GitHub traffic API (`gh api repos/daniel-filius/elo7-migracao-comparador/traffic/popular/paths`,
janela rolante de 14 dias) nos próximos ciclos do `venture-operator` — soma dos hits de
`evt-clique-saida-*.gif` é a métrica de validação do brief (meta: 30 cliques de saída em 30 dias).

## Monetização (Nuvemshop Parceiros Associados) — cadastro feito, link de afiliado pendente

**Confirmado no D0 (risco do brief resolvido): o cadastro em `partners.nuvemshop.com.br` NÃO pede
CPF/CNPJ nem documento** — só nome da empresa/marca, e-mail, senha, país e telefone (WhatsApp
Business style, sem verificação). Isso derruba a hipótese de bloqueio estrutural citada no brief.

Cadastro concluído com sucesso via `browser-agent`, conta `danielfilho.workspace@gmail.com`,
nome de parceiro "PosElo7 Comparador". Login confirmado funcionando; dashboard confirmado
acessível com o card "Link de afiliado" presente ("Divulgue o seu link de afiliado e receba
comissão de cada loja criada através dele"), saldo R$0,00, 0 lojas vinculadas (esperado, dia 0).
Senha em `NUVEMSHOP_PARTNER_PASSWORD` no `.env` (fora do git).

**Pendência não-bloqueante:** o wizard de onboarding pós-signup ("Como você quer trabalhar com a
gente?", seleção de perfil Afiliado/Agência/Desenvolvedor) apresentou comportamento instável via
automação headless — cliques em "Continuar" ora avançavam, ora reapareciam com a seleção
resetada, sem nenhuma mensagem de erro real (não é CAPTCHA, não é 2FA, não é KYC — parece bug/
race condition do próprio wizard React da Nuvemshop, ou timing sensível a como eventos sintéticos
de clique são disparados em Chromium headless). Não foi possível extrair o link de afiliado
exclusivo nesta sessão. **Não é o mesmo tipo de bloqueio de `bloqueio_estrutural`** documentado
para Hotmart (CAPTCHA) ou Gumroad (KYC) em `context/ventures.md` — é fricção de UI, não uma
barreira de política/verificação de identidade. Retry recomendado para o `venture-operator`:
tentar novamente a extração do link (talvez com delays maiores entre ações, ou aceitando que
múltiplas tentativas eventualmente completam o wizard).

**Decisão adotada nesta v1:** o CTA "Criar minha loja na Nuvemshop" aponta para
`https://www.nuvemshop.com.br/` (link direto, não rastreado) até o link de afiliado ser
recuperado. Isso não bloqueia o lançamento nem a validação do sinal de tráfego/cliques (que é
medido pelos pixels próprios, não pelo link de destino) — só adia a monetização por comissão.
Trocar `RESULTADOS.nuvemshop.link` em `quiz-logic.js` assim que o link estiver disponível, e
re-deploy (`git push`, autônomo).

## SEO

- `<title>`/`meta description` cobrindo "Elo7 fechou alternativas", "pra onde migrar loja",
  termo de urgência (data do fechamento 11/05/2026 explícita no título e no badge visual).
- `<meta property="og:*">` para compartilhamento em redes/grupos de artesãos.
- `rel="canonical"` apontando pra própria URL do GitHub Pages.
- Sem `robots.txt`/`sitemap.xml` nesta v1 (página única). Baseline de indexação registrado no
  dia do deploy: `WebSearch site:daniel-filius.github.io/elo7-migracao-comparador` → 0
  resultados (esperado, mesmo padrão de outras ventures recém-lançadas).
