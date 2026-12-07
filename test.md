# Testes e status - BurgerFlow 2.0

Atualizado em: 2026-10-24.

Este documento reúne o status atual da validação da Fase 1 e registros
históricos dos testes funcionais do MVP: cardápio, estoque, pedidos, caixa,
PDV, cozinha, usuários e menu gerencial. Resultados de rodadas anteriores
continuam registrados com suas datas e não substituem a validação atual.

## Resultado da validação da Fase 1 - 2026-10-24

### Validações executadas

- [x] `npm test --prefix backend` — 7 testes passaram, 0 falharam na execução
  de 2026-10-24.
- [x] `npm audit --prefix backend` — nenhuma vulnerabilidade conhecida.
- [x] `npm run lint --prefix frontend` — passou.
- [x] `npm run build --prefix frontend` — passou.
- [x] `GET /api/health` — retornou HTTP `200` com
  `database: connected`; MySQL local estava acessível na porta `3306`.
- [x] Inicialização do backend e aplicação de migrações pendentes verificadas.
- [x] Runner de migrações executado duas vezes sem reaplicar migrações já
  registradas.
- [x] Banco existente verificado: 12 tabelas InnoDB, 22 chaves estrangeiras,
  nenhuma referência órfã e `CHECK TABLE` aprovado para todas as tabelas.
- [x] Frontend responsivo verificado no navegador em 320, 390 e 768 px nas
  rotas `/dashboard`, `/pedidos`, `/cardapio`, `/estoque`, `/caixa`, `/cozinha`
  e `/gerencial` (21 combinações), sem overflow horizontal do documento.
- [x] Navegação inferior móvel e abertura do menu completo verificadas no
  navegador; tela de login também verificada em viewport de celular.

### Conferência dos documentos 02–04

Os três documentos foram revisados em 2026-10-24 e descrevem o estado da Fase
1 sem afirmar que todo o backlog de arquitetura foi concluído:

- [02-checklist-melhorias-arquitetura.md](doc/02-checklist-melhorias-arquitetura.md)
  está atualizado em 2026-10-22 e funciona como checklist do backlog. Os itens
  marcados permanecem concluídos; os itens desmarcados continuam pendentes.
- [03-versao-tecnica-riscos-recomendacoes.md](doc/03-versao-tecnica-riscos-recomendacoes.md)
  está atualizado em 2026-10-22 e distingue correções implementadas de riscos
  ainda abertos.
- [04-relatorio-executivo-apresentacao.md](doc/04-relatorio-executivo-apresentacao.md)
  está atualizado em 2026-10-22 e apresenta o produto como MVP operacional em
  evolução, incluindo riscos e próximos passos.

Conclusão da conferência: **os documentos 02, 03 e 04 estão preparados e
coerentes como documentação da fase**, mas isso não significa que todos os
itens arquiteturais estejam feitos. Permanecem explicitamente pendentes:

| Prioridade indicada no relatório 04 | Situação verificada | Próxima ação |
|---|---|---|
| Estabilizar pedidos, caixa e estoque | Parcial: inicialização, banco, migrações e testes básicos passaram; os testes atuais não comprovam rollback entre operações financeiras e estoque. | Criar testes de integração para sucesso, falha intermediária e rollback. |
| Uniformizar validação e autorização | Parcial: login, senha, caixa, pedidos e autorização gerencial têm validação documentada no relatório técnico; o checklist 02 ainda mantém validação das demais rotas e revisão por perfil pendentes. | Inventariar rotas restantes e cobrir permissões com testes. |
| Adicionar observabilidade | Pendente: há logs operacionais e monitoramento/reconexão do MySQL, mas não há métricas e alertas externos padronizados. | Definir logs estruturados, métricas operacionais e alertas. |
| Planejar expansão empresarial | Adiado por decisão: não há requisitos aprovados para multiunidade, refresh JWT, ERP, meios de pagamento ou integrações assíncronas. | Definir requisitos antes de alterar arquitetura ou modelo de dados. |

Esta atualização aplica as recomendações executivas ao status de testes e
prioridades; não declara como implementadas as ações que os documentos 02–04
ainda identificam como pendentes.

### Escopo ainda não coberto por testes automatizados

- [ ] Testes de integração ponta a ponta para venda, estoque e caixa na mesma
  transação.
- [ ] Validação funcional automatizada de todas as rotas protegidas e perfis.
- [ ] Fluxo completo de autenticação e operação em navegador nesta rodada.
- [ ] Testes de implantação em ambiente externo/produção.
- [ ] Teste dos fluxos autenticados em dispositivos físicos iOS/Android;
  a validação móvel desta rodada foi feita em navegador/viewport responsivo.

O status atual confirma inicialização, health check, testes de arquitetura,
dependências, lint e build. Não representa aprovação ponta a ponta de todos os
fluxos funcionais. O banco e os dados locais foram preservados; o schema
inicial continua sendo preparado separadamente das migrações incrementais.

## Registro histórico da rodada de validação - 2026-06-03

Os resultados abaixo descrevem a rodada de 2026-06-03 e foram mantidos como
histórico. O bloqueio de acesso ao MySQL registrado naquela data foi corrigido
posteriormente; consulte o resultado atual da Fase 1 acima.

Status usado naquela rodada:

- `PASS`: validado por comando nesta rodada.
- `CODIGO`: existe rota/tela/fluxo no codigo, mas nao foi confirmado em banco
  nesta rodada.
- `BLOQUEADO`: depende do MySQL local corrigido.
- `FORA DO MVP`: contradiz a regra atual do MVP documentada neste repo.
- `PENDENTE`: nao encontrado ou nao implementado de forma completa.

Validacoes executadas naquela rodada:

- [x] `find backend/src -name '*.js' -exec node --check {} \;` -> PASS.
- [x] `npm run lint --prefix frontend` -> PASS.
- [x] `npm run build --prefix frontend` -> PASS.
- [x] `GET /api/health` com backend local na porta `3006` -> PASS.
- [ ] Login/API funcional -> BLOQUEADO. `POST /api/auth/login` retornou
  `500` com `Access denied for user 'root'@'localhost'`.
- [ ] Suite `backend/tests/gerencial-function-tests.mjs` -> BLOQUEADO pelo
  mesmo acesso ao MySQL. Resultado da tentativa: 32 testes, 1 PASS, 31 FAIL;
  o unico PASS foi a validacao de erro JSON.

Observacao daquela rodada: o checklist amplo abaixo inclui itens que nao
pertencem ao MVP atual. A regra documentada do MVP permite estoque negativo,
nao inclui `estoque_minimo`, alerta de estoque baixo nem custo/lucro real; o
ingrediente e o unico item que controla estoque. Essas regras precisam de
decisao de produto antes de qualquer mudanca de comportamento.

## Checklist funcional amplo - recebido em 2026-06-03

Este checklist é um inventário funcional histórico. As marcações `CODIGO`,
`BLOQUEADO` e `PENDENTE` abaixo refletem o levantamento de 2026-06-03; não são
uma revalidação de cada funcionalidade na Fase 1.

Em particular, os itens marcados como bloqueados por acesso ao MySQL e o
resultado de aprovação do sistema abaixo descrevem somente a tentativa de
2026-06-03. Não representam o estado atual do banco, que foi conectado e
verificado na validação de 2026-10-24.

### Cardapio

Cadastro de Produto:

- [ ] Criar produto - CODIGO, precisa reteste com MySQL.
- [ ] Editar produto - CODIGO, formulario abre em modal/popup.
- [ ] Excluir produto - CODIGO parcial: backend desativa; nao remove fisicamente.
- [ ] Ativar produto - CODIGO via campo `Ativo` no formulario de edicao.
- [ ] Desativar produto - CODIGO via botao `Desativar`.
- [ ] Adicionar imagem - PENDENTE, nao ha campo/upload de imagem no item.
- [ ] Definir preco - CODIGO via `preco_venda`.
- [ ] Definir categoria - CODIGO.
- [ ] Vincular ingredientes - CODIGO via composicao de produto.
- [ ] Produto aparece no cardapio - CODIGO via `aparece_cardapio`.

Cadastro de Ingrediente:

- [ ] Criar ingrediente - CODIGO.
- [ ] Editar ingrediente - CODIGO.
- [ ] Excluir ingrediente - CODIGO parcial: backend desativa; nao remove
  fisicamente.
- [ ] Definir unidade de medida - CODIGO.
- [ ] Definir custo - FORA DO MVP.
- [ ] Definir quantidade inicial - CODIGO.

Combo:

- [ ] Criar combo - CODIGO.
- [ ] Adicionar produtos ao combo - CODIGO.
- [ ] Editar combo - CODIGO.
- [ ] Excluir combo - CODIGO parcial: backend desativa.
- [ ] Vender combo - CODIGO, precisa reteste com MySQL.

Promocao:

- [ ] Criar promocao - CODIGO.
- [ ] Aplicar desconto - CODIGO por preco promocional.
- [ ] Definir validade - CODIGO por data de inicio/fim.
- [ ] Encerrar promocao - CODIGO parcial por `ativo = false`/data fim.

### Estoque

Entradas:

- [ ] Registrar entrada - CODIGO.
- [ ] Atualizar quantidade - CODIGO.
- [ ] Atualizar custo medio - FORA DO MVP.
- [ ] Historico de entrada salvo - CODIGO.

Saidas:

- [ ] Baixa manual - CODIGO.
- [ ] Baixa por venda - CODIGO, precisa reteste com MySQL.
- [ ] Baixa por perda - CODIGO parcial: usar saida manual com motivo.
- [ ] Historico de saida salvo - CODIGO.

Controle:

- [ ] Impedir estoque negativo - FORA DO MVP; regra atual permite negativo.
- [ ] Exibir estoque atual - CODIGO.
- [ ] Exibir custo atual - FORA DO MVP.
- [ ] Exibir movimentacoes - CODIGO.
- [ ] Alerta de estoque baixo - FORA DO MVP; dashboard mostra estoque negativo.

### Caixa

Abertura:

- [ ] Abrir caixa - CODIGO via backend/menu gerencial; tela Caixa so acompanha.
- [ ] Informar valor inicial - CODIGO.
- [ ] Registrar operador - CODIGO.

Movimentacoes:

- [ ] Registrar venda dinheiro - CODIGO, precisa reteste com MySQL.
- [ ] Registrar venda PIX - CODIGO, precisa reteste com MySQL.
- [ ] Registrar venda cartao - CODIGO, precisa reteste com MySQL.
- [ ] Registrar sangria - CODIGO via backend/menu gerencial.
- [ ] Registrar suprimento - CODIGO via backend/menu gerencial.

Fechamento:

- [ ] Fechar caixa - CODIGO via backend/menu gerencial.
- [ ] Exibir resumo - CODIGO.
- [ ] Calcular diferenca - CODIGO.
- [ ] Gerar relatorio - CODIGO parcial: relatorio gerencial de produtos vendidos.

### PDV

Venda:

- [ ] Iniciar venda - CODIGO quando existe caixa aberto.
- [ ] Adicionar produto - CODIGO.
- [ ] Alterar quantidade - CODIGO.
- [ ] Remover produto - CODIGO.
- [ ] Aplicar desconto - CODIGO parcial: backend aceita desconto por item, mas
  o PDV nao possui controle visual de desconto.
- [ ] Cancelar venda - CODIGO parcial: limpa pedido antes de finalizar; depois
  de finalizado usa status `cancelado`.
- [ ] Finalizar venda - CODIGO, precisa reteste com MySQL.

Pagamento:

- [ ] Dinheiro - CODIGO.
- [ ] PIX - CODIGO.
- [ ] Cartao debito - CODIGO.
- [ ] Cartao credito - CODIGO.
- [ ] Multiplas formas de pagamento - PENDENTE, o PDV aceita uma forma por
  venda.

Integracoes:

- [ ] Baixa estoque automatica - CODIGO, precisa reteste com MySQL.
- [ ] Gera pedido automaticamente - CODIGO, precisa reteste com MySQL.
- [ ] Registra no caixa - CODIGO, precisa reteste com MySQL.
- [ ] Atualiza relatorios - CODIGO parcial via relatorio gerencial.

### Pedidos

Gestao:

- [ ] Criar pedido - CODIGO via PDV/API.
- [ ] Editar pedido - PENDENTE, tela altera status; nao edita itens/dados.
- [ ] Cancelar pedido - CODIGO por status `cancelado`.
- [ ] Alterar status - CODIGO.

Status:

- [ ] Recebido - CODIGO como status `novo`.
- [ ] Em preparo - CODIGO.
- [ ] Pronto - CODIGO.
- [ ] Entregue - CODIGO.
- [ ] Cancelado - CODIGO em Pedidos/Gerencial; Cozinha nao lista cancelados.

Validacoes:

- [ ] Historico de status - PENDENTE, nao ha tabela/historico dedicado.
- [ ] Horario registrado - CODIGO por `criado_em`/`atualizado_em`.
- [ ] Responsavel registrado - CODIGO parcial por `usuario_id`.

### Cozinha

Recebimento:

- [ ] Pedido aparece automaticamente - CODIGO via listagem; tempo real precisa
  reteste/manual.
- [ ] Exibe produtos corretamente - CODIGO.
- [ ] Exibe observacoes - CODIGO.

Producao:

- [ ] Iniciar preparo - CODIGO.
- [ ] Alterar para pronto - CODIGO.
- [ ] Atualizar painel em tempo real - PENDENTE; tela usa carregamento via API,
  nao websocket/SSE.

### Usuarios

Controle de Acesso:

- [ ] Administrador - CODIGO.
- [ ] Gerente - CODIGO.
- [ ] Caixa - PENDENTE como perfil separado; regra atual usa `vendedor` e
  permissoes de caixa/gerencial.
- [ ] Cozinha - CODIGO.

Seguranca:

- [ ] Login - BLOQUEADO nesta rodada por MySQL local.
- [ ] Logout - CODIGO.
- [ ] Troca de senha - CODIGO.
- [ ] Bloqueio de acesso indevido - CODIGO, precisa reteste com MySQL.

### Teste de Integracao Completa

Fluxo completo:

- [ ] Abrir caixa - BLOQUEADO por MySQL local.
- [ ] Criar pedido - BLOQUEADO por MySQL local.
- [ ] Adicionar produtos - BLOQUEADO por MySQL local para validacao ponta a
  ponta.
- [ ] Finalizar venda - BLOQUEADO por MySQL local.
- [ ] Registrar pagamento - BLOQUEADO por MySQL local.
- [ ] Pedido aparece na cozinha - BLOQUEADO por MySQL local.
- [ ] Cozinha altera para pronto - BLOQUEADO por MySQL local.
- [ ] Estoque e baixado - BLOQUEADO por MySQL local.
- [ ] Caixa registra valor - BLOQUEADO por MySQL local.
- [ ] Relatorios atualizados - BLOQUEADO por MySQL local.
- [ ] Fechar caixa sem erros - BLOQUEADO por MySQL local.

Resultado final:

- [ ] Sistema aprovado para uso - PENDENTE ate corrigir MySQL e rodar smoke
  completo.
- [x] Sistema necessita correcoes - SIM: corrigir acesso local ao MySQL e
  decidir se itens fora do MVP entram em nova fase.

## Regra atual de estoque

O sistema aceita estoque negativo.

- Se faltar estoque, a venda nao e bloqueada.
- O pedido e criado normalmente.
- O caixa registra a venda normalmente.
- O estoque e baixado mesmo que fique negativo.
- O backend retorna aviso em `avisos_estoque`.
- O frontend mostra o aviso em popup visual, sem travar o botao de finalizar.

Exemplo:

```text
Estoque atual de Batata: 200 gr
Produto Fritas usa: 300 gr
Depois da venda: -100 gr
```

## Fluxo atual de venda

1. Abrir caixa.
2. Acessar `/caixa`.
3. Montar pedido no PDV.
4. Finalizar pedido.
5. Backend cria pedido e itens.
6. Backend resolve ingredientes.
7. Backend baixa estoque dos ingredientes.
8. Backend registra movimento de estoque.
9. Backend registra movimento de caixa do tipo `venda`.
10. Frontend limpa pedido e mostra popup de sucesso.
11. Se houver estoque negativo, frontend mostra popup de aviso.

## Atualizacao da tela Cardapio

- O botao `Editar` abre o formulario em popup/modal visual.
- O popup de edicao permite atualizar dados principais, composicao,
  combo ou promocao conforme o tipo do item.
- A lista de itens cadastrados tem filtro por texto, tipo, categoria,
  status e exibicao no cardapio.
- A opcao `todos` dos filtros fica somente no frontend e nao e salva no banco.

## Checklist validado por comando ou smoke test

- [x] Schema atual aplicado em MySQL.
- [x] Migracao `migration_cardapio_estoque_basico.sql` aplicada em MySQL.
- [x] Backend passou em checagem de sintaxe com `node --check`.
- [x] Frontend passou em `npm run lint`.
- [x] Frontend passou em `npm run build`.
- [x] Tela `/caixa` carregou em screenshot Playwright com o PDV visivel.
- [x] Receita com ingrediente duplicado foi agrupada sem erro
  `produto_ingredientes.uk_produto_ingrediente`.
- [x] Venda com estoque insuficiente foi concluida.
- [ ] Venda com estoque insuficiente exige autorizacao gerencial para liberar (fluxo de melhoria)
- [x] Estoque ficou negativo no smoke test.
- [x] Resposta de pedido retornou aviso de estoque negativo.
- [x] `frontend/src` ficou sem uso ativo de `alert`, `confirm`, `prompt` ou
  `window.*`.

## Registro histórico de validação manual no navegador

Os itens marcados abaixo foram registrados em rodadas anteriores, não foram
reexecutados na validação de 2026-10-24 e não devem ser interpretados como
resultado atual. Credenciais de teste foram removidas deste documento; use
usuários e senhas configurados localmente.

- [x] Login de teste executado na rodada histórica (credenciais omitidas).
- [x] Dashboard abre apos login.
- [x] Menu mostra Cardapio.
- [x] Menu mostra Estoque.
- [x] Menu mostra Caixa.
- [x] Menu mostra Pedidos.
- [x] Menu mostra Cozinha.
- [x] Menu mostra Gerencial para perfil `admin` e `gerente`.

### Cardapio / Cadastrar Item

- [x] Cadastrar ingrediente por caixa.
- [x] Cadastrar ingrediente por pacote.
- [x] Cadastrar ingrediente por medida direta.
- [x] Cadastrar produto com 1 ingrediente.
- [x] Cadastrar produto com varios ingredientes.
- [x] Cadastrar combo com produtos.
- [x] Cadastrar promocao apontando para produto ou combo.
- [x] Editar item em popup.
- [x] Filtrar itens cadastrados por texto, tipo, categoria, status e cardapio.
- [x] Desativar item em popup.
- [x] Confirmar que ingrediente nao aparece no cardapio.
- [x] Confirmar que categoria `todos` nao e salva no banco.

### Estoque

- [x] Listar ingredientes.
- [x] Registrar entrada.
- [x] Registrar saida.
- [x] Registrar ajuste.
- [x] Ver historico.
- [x] Confirmar que saida manual pode deixar saldo negativo.

### Caixa e PDV

- [x] Abrir caixa.
- [x] Registrar suprimento.
- [x] Registrar sangria.
- [x] PDV aparece apenas com caixa aberto.
- [x] PDV lista itens do cardapio.
- [x] PDV filtra categoria.
- [x] PDV adiciona item com `+1`.
- [x] PDV altera quantidade em popup.
- [x] PDV remove item.
- [x] PDV limpa pedido.
- [x] PDV calcula total.
- [x] PDV finaliza pedido.
- [x] PDV mostra aviso visual quando estoque fica negativo.
- [x] Caixa mostra movimento de venda.
- [x] Caixa calcula total de vendas.
- [x] Caixa calcula saldo esperado.
- [x] Caixa fecha.

### Pedidos e Cozinha

- [x] Pedido criado pelo PDV aparece em Pedidos.
- [x] Pedido criado pelo PDV aparece na Cozinha.
- [x] Pedidos muda status.
- [x] Cozinha muda para `em_preparo`.
- [x] Cozinha muda para `pronto`.
- [x] Cozinha muda para `entregue`.
- [x] Pedido entregue aparece na coluna `entregue` da Cozinha.

### Menu Gerencial

- [x] Login admin mostra link `Gerencial`.
- [x] Login sem permissao nao mostra link `Gerencial`.
- [x] Acesso direto a `/gerencial` sem permissao mostra acesso restrito.
- [x] Card `Caixa Gerencial` mostra status e resumo.
- [x] Card `Pedidos` permite corrigir status com rota gerencial.
- [x] Card `Reimpressao` mostra previa e permite imprimir comprovante.
- [x] Card `Produtos vendidos` gera relatorio por periodo.
- [x] Card `Usuarios` lista usuarios.
- [x] Admin cadastra usuario.
- [x] Admin desativa usuario.
- [x] Gerente nao cadastra usuario (bloqueado).
- [x] Card `Alterar senha` altera senha propria.

## Registro histórico: teste mínimo de estoque negativo

1. Criar ingrediente Batata com `quantidade_total_base = 200` e
   `unidade_base = gr`.
2. Criar produto Fritas usando 300 gr de Batata.
3. Abrir caixa.
4. Vender 1 Fritas pelo PDV.

Resultado esperado:

- [x] pedido criado com sucesso.
- [x] caixa registrado com sucesso.
- [x] estoque de Batata atualizado para `-100 gr`.
- [x] venda nao bloqueada.
- [x] popup mostra aviso de estoque negativo.

Evidencia executada em 2026-05-19:

- Dados do teste: sufixo `568167`.
- Produto vendido: `BF Fritas 568167`.
- Pedido criado: numero `13`, id `26`.
- Caixa usado: id `11`.
- Estoque final do ingrediente `BF Batata Venda 568167`: `-100.000 gr`.
- Popup exibido no PDV:
  `Venda finalizada com aviso` e aviso de estoque negativo.
- Cozinha moveu o pedido para `em_preparo`, `pronto` e `entregue`.
- Pedido entregue ficou visivel na coluna `entregue` da Cozinha.
- Pedido foi alterado para `cancelado` na tela Pedidos.
- Caixa foi fechado pela tela com sucesso.

## Registro histórico: testes automatizados — Função Gerencial (2026-05-23)

Script criado:

- `backend/tests/gerencial-function-tests.mjs`

Relatorio gerado:

- `backend/test-results/gerencial-function-report.json`

Resumo da execucao:

- Total: 36
- PASS: 36
- FAIL: 0
- SKIP: 0

Principais pontos validados (PASS):

- abertura de caixa por gerente/admin
- abertura de caixa por vendedor com autorizacao gerencial temporaria
- bloqueio de abertura duplicada
- bloqueio de valor inicial negativo
- suprimento e sangria com caixa aberto, valor valido e motivo obrigatorio
- bloqueio de valor invalido em movimentacao
- bloqueio de sangria acima do esperado sem autorizacao gerencial
- fechamento com diferenca exige observacao
- fechamento por vendedor exige autorizacao gerencial
- Pix e cartao nao entram no dinheiro fisico esperado
- bloqueio de venda com caixa fechado
- venda permitida com caixa aberto via `POST /api/pedidos`
- fluxo principal mantido: pedido aparece na cozinha e cria movimento `venda`
- erros de API retornando JSON
- fechamento de caixa com calculo oficial no backend
- auditoria de acoes gerenciais (`caixa.aberto`, `caixa.fechado`,
  `caixa.suprimento`, `caixa.sangria`, `caixa.autorizacao_gerencial`,
  `caixa.fechamento_com_diferenca`)

Checklist manual sugerido para frontend (Caixa):

- [ ] login como vendedor e tentar abrir caixa (deve pedir autorizacao gerencial)
- [ ] login como vendedor e tentar fechar caixa (deve pedir autorizacao gerencial)
- [ ] tentar suprimento sem motivo (deve bloquear com mensagem clara)
- [ ] tentar sangria sem motivo (deve bloquear com mensagem clara)
- [ ] tentar fechar com diferenca sem observacao (deve bloquear)
- [ ] validar previa de diferenca visual vs calculo oficial retornado pelo backend

## Comandos uteis

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
npm run lint
npm run build
```

Banco:

```bash
mysql -u root -p < databases/schema.sql
```

O comando solicitará a senha sem incluí-la no histórico do terminal. As
migrações incrementais em `backend/migrations` são aplicadas pelo backend na
inicialização; não execute scripts antigos de migração manualmente sem
confirmar que ainda pertencem à versão do schema em uso.

Checar mensagens nativas no frontend:

```bash
rg -n "\b(alert|confirm|prompt)\s*\(|window\." frontend/src
```

## Checklist de Estabilidade do Sistema

Status baseado na implementação e nas verificações descritas nesta página:

### Banco de dados

- [x] Backend aguarda conexão MySQL antes de abrir a porta da API.
- [x] No Windows, tenta iniciar MySQL portátil local quando configurado.
- [x] Configuração aceita host/porta ou socket via variáveis de ambiente.
- [x] Migrações incrementais versionadas são registradas e aplicadas uma vez.
- [ ] Criação automática do schema inicial e seed em ambiente novo.
- [x] Health check consulta o MySQL e informa indisponibilidade com `503`.
- [x] Monitoramento periódico tenta recuperar a conexão com o banco.

### Backend e segurança

- [x] Pool de conexões MySQL configurado.
- [x] Middleware global padroniza as respostas de erro.
- [x] Schemas Zod e rate limiting aplicados aos fluxos de autenticação e
  autorização gerencial cobertos pelos testes.
- [x] JWT exige segredo configurado e rejeita o segredo padrão conhecido.
- [x] RBAC implementado e testado para os perfis cobertos.
- [x] Auditoria transacional implementada para troca de senha e ações
  administrativas/caixa cobertas no código.
- [ ] Cobertura automatizada de validação, RBAC e auditoria para todas as rotas
  sensíveis.

### Frontend e operação

- [x] Comandos de instalação, configuração e execução documentados no
  [README.md](README.md).
- [x] Lint e build de produção do frontend passaram na validação da Fase 1.
- [ ] Testes automatizados de fluxos completos no navegador.
- [ ] Script único de diagnóstico de dependências e portas.
- [ ] Estratégia de recuperação e feedback do frontend validada para todas as
  falhas temporárias de API.

### Testes e implantação

- [x] Testes automatizados de backend: 7 passaram na validação da Fase 1.
- [x] Health check de API com banco conectado validado.
- [x] Integridade estrutural do banco local verificada.
- [ ] Testes de integração ACID para pedido, estoque e caixa.
- [ ] Smoke test completo de abertura de caixa, venda e fechamento após
  implantação em cada ambiente.
