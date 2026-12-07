# GapSkill — Roadmap de Milestones e Deployments

**Regra operacional:** não publicar cada correcção nem cada commit. O trabalho acumula-se na branch `main` até fechar um milestone completo. Cada milestone é um bloco funcional coerente e constitui um ponto candidato a deployment. O deployment só acontece depois dos critérios de fecho estarem comprovados e da autorização de publicação aplicável; não fazer deploy durante o trabalho interno do milestone.

**Princípios**
- Desenvolver directamente na `main`; não abrir branches de trabalho sem pedido explícito.
- Agrupar alterações profundas e relacionadas; evitar ciclos de deployment para alterações cosméticas.
- Nenhum segredo, CV real ou comprovativo financeiro no repositório.
- Não alterar dados de produção nem executar migrações destrutivas sem autorização explícita.
- Não activar pagamentos, preços, remuneração ou políticas ainda não decididos.
- Não apresentar dados simulados como resultados reais.
- Percentagens de progresso devem reflectir tarefas verificadas; distinguir código implementado de validação e deployment.
- Um milestone não fecha só por a interface existir: requer testes relevantes, revisão de segurança e evidência real de lint, TypeScript, testes e build.
- Se os checks falharem, corrigir dentro do mesmo milestone e não publicar.

## Milestones de implementação

| ID | Bloco publicável | Âmbito agrupado | Dependências | Critérios obrigatórios de fecho |
|---|---|---|---|---|
| **GS-M0** | Base técnica e qualidade de entrega | Inventário do código existente; compatibilidade de Next.js/React/TypeScript; configuração de ambientes; scripts e CI; erros de build; contratos de API; documentação e critérios de teste | — | Lint, TypeScript, testes existentes e build executados; falhas conhecidas documentadas; nenhuma funcionalidade existente quebrada. É a base técnica, não uma publicação comercial isolada. |
| **GS-M1** | Identidade, privacidade e ficheiros | Autenticação; perfil do estudante; RBAC no servidor; consentimento versionado; auditoria; upload privado e validação de ficheiros; retenção/exportação/apagamento definidos | GS-M0 | Testes de acesso não autorizado e isolamento; ficheiros não públicos; consentimentos auditáveis; fluxos de erro tratados. Migrações revistas e reversíveis quando possível. |
| **GS-M2** | CV e vagas com dados rastreáveis | Versões de CV; PDF/DOCX e fluxo de imagem/OCR preparado; extracção com evidência e confiança; colagem de vaga/link e inserção manual; normalização, prazos, estados e deduplicação inicial | GS-M1 | Testes com fixtures representativas; ficheiros inválidos e baixa confiança tratados; protecção SSRF para URLs; origem e data da vaga guardadas; nenhuma extracção inventada apresentada como facto. |
| **GS-M3** | Conhecimento de cargos e análise de lacunas | Taxonomia; famílias de cargos; grafos versionados de tarefas/subtarefas; revisão humana; comparação vaga–CV; pontuação reproduzível; relatório gratuito e detalhado | GS-M2 | Conjunto de casos de validação revisto; evidências ligadas à origem; pontuação neutra em relação a compras; níveis declarados separados dos verificados; revisão e versões auditáveis. |
| **GS-M4** | Diagnóstico e simuladores verificáveis | Banco versionado de questões; tentativas; rubricas; exercícios práticos; temporização/limites; reavaliação e comparação antes/depois | GS-M3 | Testes de integridade e repetição; resultados reproduzíveis; diagnóstico actualiza apenas competências efectivamente avaliadas; trilho de auditoria. |
| **GS-M5** | Formação, turmas e aulas | Catálogo de cursos/módulos; planos de formação; turmas; calendário; lista de espera; lotação; aulas, presenças, materiais e gravações; cancelamento/reposição | GS-M3; GS-M1 | Testes de lotação, prazos, cancelamento, reposição e presença; incompatibilidade com prazo da vaga claramente indicada; integrações externas podem permanecer desactivadas até configuração. |
| **GS-M6** | Pedidos, carteira, créditos e pagamentos | Produtos/preços configuráveis; pedidos; ledger append-only; reserva/consumo/devolução de créditos; M-Pesa API; transferência com comprovativo e aprovação manual; reconciliação, recibos e reembolsos | GS-M1; GS-M5 | Testes de idempotência, concorrência, callbacks, duplicados e compensação; transferência não aprovada não liberta serviço; aprovação financeira segregada. Activação comercial depende das decisões pendentes e credenciais operacionais. |
| **GS-M7** | Operação de consultores | Manifestação de interesse; triagem; avaliação; contratação/onboarding; disponibilidade; atribuição e suplência; registo de aula; avaliação; pré-nota e pagamento | GS-M5; GS-M6 | Interesse público não cria conta; acessos limitados; estudante não expõe CV completo ao consultor; aprovação de pagamento segregada; ciclo de suspensão/desligamento testado. Tarifas só após decisão formal. |
| **GS-M8** | Prescrição personalizada e passaporte | Plano por vaga e orçamento; compra integral ou por itens; progresso; alertas de prazo; relatório de evolução; passaporte de competências, PDF/QR e validade | GS-M3; GS-M4; GS-M5; GS-M6 | Plano respeita prazo e disponibilidade; estados declarada/verificada explícitos; acesso partilhável limitado e validade verificável; custos e opções comerciais configurados apenas após aprovação. |
| **GS-M9** | Aquisição, comunicação e crescimento | Site público final; páginas indexáveis por famílias de cargos; alertas por email/SMS/WhatsApp; preferências e opt-out; UTM e funil; formulário de interesse de consultores | GS-M2; GS-M3; GS-M7 | Consentimentos respeitados; webhooks autenticados; erros e duplicados tratados; páginas não prometem emprego; recolha de dados minimizada. |
| **GS-M10** | Backoffice, analítica e preparação de escala | Gestão de vagas, taxonomia, grafos, conteúdos, utilizadores, suporte, preços e políticas; métricas de funil, receita, créditos, qualidade, lotação e lacunas sem oferta | GS-M3 a GS-M9 | Métricas reconciliadas com dados operacionais; filtros por papel; testes de autorização e desempenho; decisões de produção e políticas legais revistas. |
| **GS-M11** | Hardening e release de produção | Regressão ponta a ponta; segurança e isolamento; acessibilidade; observabilidade; backups e teste de restore; desempenho; revisão de privacidade e fiscal; runbook e rollback | Milestones anteriores necessários ao âmbito de lançamento | Todos os checks obrigatórios verdes; fluxos críticos testados; sem vulnerabilidades bloqueadoras conhecidas; restore e rollback documentados; lista de limitações aprovada. |

## Gatilho de deployment por milestone

Para cada milestone, seguir exactamente este ciclo:

1. **Construção agrupada:** acumular commits relacionados na `main`; não publicar por pequenas alterações.
2. **Validação local/CI:** executar lint, TypeScript, testes e build, além dos testes específicos do bloco.
3. **Revisão funcional e de segurança:** validar permissões, estados de erro, persistência, migrações e regressões relevantes.
4. **Fecho formal:** registar o que foi implementado, evidências, limitações e percentual verificado.
5. **Deployment do bloco:** apenas após o fecho e autorização de publicação aplicável. Se algum critério falhar, não publicar e continuar no mesmo milestone.
6. **Verificação pós-deployment:** confirmar health check, logs, rotas principais e migrações/compatibilidade; registar o resultado. Não repetir deploy para ajustes menores; acumular ajustes no próximo bloco, excepto se houver incidente de produção que exija correcção urgente.

Um deployment pode ser adiado mesmo depois do fecho técnico se faltarem credenciais, aprovações comerciais, requisitos legais ou autorização. O fecho do milestone não significa automaticamente que todos os serviços externos estejam activos.

## Gates de qualidade

- **Gate A — Base segura:** GS-M0 e GS-M1.
- **Gate B — Análise fiável:** GS-M2 e GS-M3.
- **Gate C — Competência verificada:** GS-M4.
- **Gate D — Operação e dinheiro íntegros:** GS-M5, GS-M6 e GS-M7.
- **Gate E — Jornada completa:** GS-M8 e GS-M9.
- **Gate F — Produção preparada:** GS-M10 e GS-M11.

## Decisões de negócio ainda pendentes

Não inventar nem activar por omissão: validade, reembolso, conversão e bónus de créditos; preços; remuneração de consultores; fontes prioritárias e acordos de vagas; fornecedor de videoconferência e política de gravação; facturação/IVA/retenções; critérios de turmas e datas de corte; passaporte e dados visíveis a terceiros; domínio/marca final.

## Modelo de reporte contínuo

Em cada continuação do projecto, reportar:
- milestone actual e percentagem verificada desse milestone;
- progresso global estimado, explicitamente separado de funcionalidades apenas planeadas;
- alterações agrupadas e commits relevantes;
- resultados observados de lint, TypeScript, testes e build;
- riscos/bloqueios e critério que falta para o próximo deployment;
- estado do último deployment (não iniciado, autorizado, em curso ou verificado).

**Estado inicial deste roadmap:** plano de milestones definido; não implica que os blocos funcionais estejam implementados nem autoriza por si só um deployment.

## Estado de execução verificado — 2026-12-04

Este registo complementa o plano; não altera nem flexibiliza os gates de deployment.

- **GS-M0 — 100% (fecho técnico):** lint, TypeScript, testes unitários e build passaram no commit `dc3fd75cfa2f853f7f1c565b92117656b8387667`. Evidência CI: https://github.com/al-alanga/gapskill/actions/runs/47376637653. O milestone é tecnicamente fechado; não representa autorização de publicação nem certifica a prontidão comercial.
- **GS-M1 — em curso:** existem validação inicial de consentimento por versão, limites e verificação básica de assinatura de PDF/DOCX, respostas sem cache e informação de privacidade. Permanecem por implementar autenticação, perfil persistente, autorização por proprietário no servidor, registo durável de consentimentos/auditoria, armazenamento privado e fluxos verificáveis de exportação/eliminação. A versão actual não deve ser descrita como conta autenticada nem como consentimento auditado.
- **Deployment:** bloqueado/não iniciado. Não foi efectuado deployment nesta intervenção.
- **Próximo gate:** construir identidade e autorização no servidor antes de permitir histórico ou persistência de CV/resultados. Não executar migrações nem alterar dados de produção sem autorização explícita; não inventar fornecedor ou configuração operacional ausente.

Percentagens são estimativas de execução, não uma declaração de prontidão para produção. A conclusão de cada gate depende de testes específicos e evidência CI do commit correspondente.


### Registo de intervenção — 2026-12-04 (hardening HTTP)

- **Alteração agrupada:** adicionados cabeçalhos globais de segurança do browser em `next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva para câmara/microfone/geolocalização e `Cross-Origin-Opener-Policy: same-origin`. O cabeçalho `X-Powered-By` continua desactivado.
- **Motivo:** reduzir MIME sniffing, embedding em frames, exposição de referenciadores e acesso desnecessário a capacidades do dispositivo. Estes cabeçalhos são uma camada defensiva; não substituem autenticação, autorização, CSP revista nem testes de isolamento.
- **GS-M1:** progresso estimado actualizado para 55% (hardening e privacidade parcial; identidade, persistência, auditoria e direitos do titular continuam bloqueadores do fecho).
- **Validação:** commit `ac4f039d146443db4f6fa44864586f4ffb3b7cbe`; CI deste commit pendente de execução/conclusão no momento deste registo. O CI verde anterior em `a7c01b6` valida os gates de testes, TypeScript, lint e build para o código anterior, não para esta alteração.
- **Deployment:** continua bloqueado; nenhuma publicação foi iniciada ou autorizada por esta intervenção.


### Registo de intervenção — 2026-12-04 (entrada multipart resiliente)

- **Alteração agrupada:** a rota `POST /api/analyze` passa a validar explicitamente o tipo de conteúdo multipart e a normalizar falhas de parsing para resposta HTTP 400, sem expor detalhes internos do parser. O limite de bytes continua a ser aplicado antes do parsing.
- **Testes adicionados:** tipo de conteúdo incompatível, formulário multipart válido e corpo multipart malformado. Ficheiro: `tests/multipart.test.ts`.
- **Commits:** `09a416fd6d23665de9975447cfff205024b0d0f0` (parser seguro), `d79a35a1baaedbeb981ca81f0ce6f2eef8639487` (integração na API), `8fab0f01c29c04b34dcc31495a5049875d4dfb66` (testes).
- **GS-M1:** estimativa de progresso 58%; é hardening da entrada da API, não implementação de identidade. Autenticação, RBAC, persistência auditável, armazenamento privado e direitos do titular continuam em falta.
- **Validação CI:** no momento do registo, os workflows dos três commits estavam em curso; não declarar lint, TypeScript, testes e build aprovados para este conjunto até à conclusão do CI.
- **Deployment:** bloqueado/não iniciado. Não foi feito deployment nem alteração à base de dados.


### Registo de intervenção — 2026-12-04 (eliminação local do relatório)

- **Alteração agrupada:** a página `/resultado` oferece agora a acção explícita “Eliminar relatório deste navegador”, que remove `gapskill:last-report` do `sessionStorage` e apresenta confirmação. A página de privacidade descreve esta capacidade.
- **Limite importante:** a acção elimina apenas a cópia local do relatório nesta sessão/navegador. Não apaga logs de infraestrutura nem cria um mecanismo de eliminação de dados no servidor; esses fluxos continuam dependentes de política de retenção, identidade e persistência ainda não implementadas.
- **Commits:** `bcb25f66ac4d90acb93aa9b70aadf96b4c7593ac` (acção de eliminação local); `9fe018debe3c0118143f0b5c7f0d433de859e622` (texto de privacidade).
- **GS-M1:** estimativa de progresso 60%; a funcionalidade de controlo local está implementada, mas não substitui autenticação, RBAC, auditoria durável, armazenamento privado nem direitos do titular no servidor.
- **Validação:** CI do commit `bcb25f6` estava em curso no momento da consulta; o commit de documentação `9fe018d` ainda não tinha resultado CI visível. Não declarar o conjunto totalmente validado antes da conclusão.
- **Deployment:** bloqueado/não iniciado; nenhuma publicação nem migração de base de dados foi executada.


### Registo de intervenção — 2026-12-04 (contrato de privacidade partilhado)

- **Alterações agrupadas:** criada `lib/privacy.ts` com a versão do aviso e a chave do relatório local; formulário e endpoint de análise usam a mesma constante de versão; a página de resultados usa a mesma chave para leitura e eliminação. A eliminação local passou também a apresentar erro explícito se o navegador bloquear o acesso ao armazenamento.
- **Teste novo:** `tests/privacy.test.ts` verifica o formato/versionamento do aviso e a chave de armazenamento.
- **Commits:** `589419f2c0209982f36c8d0860828902aefbbcf4` (constantes), `cc1ce7f` e `c16ba63` (formulário/API), `c5292911b628c6463b54a2ff5534ad1c9f2c2934` e `e464647e7d15cf445b19e72d55b18a4915f3702d` (resultado), `33d539c66816f22a7e64601c75280f94848e288f` (teste).
- **GS-M1:** estimativa 62%; coerência de implementação local reforçada, mas identidade, RBAC, consentimento/auditoria persistente, armazenamento privado e eliminação/exportação no servidor continuam por implementar.
- **CI:** os workflows dos commits mais recentes estão em curso ou em fila no momento do registo. Não declarar o conjunto verde antes de confirmar os gates de lint, TypeScript, testes e build.
- **Deployment/base de dados:** nenhum deployment e nenhuma migração ou alteração à base de dados.


### Registo de intervenção — 2026-12-04 (minimização verificável do relatório local)

- **Alteração agrupada:** criada `toLocalDisplayReport` em `lib/privacy.ts`, com lista explícita de campos permitidos para armazenamento local. O formulário passou a usar essa função, e não um objecto montado inline. São excluídos os resumos brutos do CV/vaga e os excertos de evidência dos requisitos e lacunas.
- **Teste de privacidade:** `tests/privacy.test.ts` inclui agora teste de minimização que verifica a ausência de texto bruto e excertos de evidência no JSON guardado, preservando os campos necessários para a página de resultados.
- **Commits:** `d2dcaeb1d1f4086316fcf186c1ac57cc96a094f1` (helper de minimização), `ecc38ece3f491a47366c1a50dc07f7e413710a65` (integração no formulário), `a0b5a8e99e64f6ea4732d0abbf7b481f1368fc1f` (teste).
- **GS-M1:** estimativa 64%; esta intervenção melhora a minimização de dados no browser, mas não implementa identidade, RBAC, consentimento/auditoria persistente, armazenamento privado ou eliminação/exportação no servidor.
- **CI:** workflows dos commits novos ainda por confirmar após a última consulta; não declarar o conjunto validado sem resultados finais.
- **Deployment/base de dados:** sem deployment e sem alterações à base de dados.


### Registo de intervenção — 2026-12-07 (validar relatório ao ler do browser)

- **Alteração agrupada:** criada `parseLocalDisplayReport` para validar o JSON recuperado do `sessionStorage`, verificar tipos e limites de score/níveis, e reconstruir o objecto usando apenas campos permitidos. A página `/resultado` deixou de confiar directamente em `JSON.parse`; registos inválidos são descartados em vez de renderizados.
- **Testes adicionados:** JSON malformado, estrutura inesperada, campos extra/sensíveis, score fora do intervalo e níveis inválidos.
- **Commits:** `bd583b9ee31e381c1cc70df23b1b6385868da0f3` (validador), `5646616bff504d7c02ee41bb03536c551f44153f` (integração na página), `c7b40c53c9a06cdbfc12b0bddbd0e5b148e52ab0` (testes).
- **GS-M1:** estimativa 66%; reforçada validação do armazenamento local. Continua em falta a identidade/autorização de servidor, auditoria persistente, armazenamento privado e operações de titular no servidor.
- **CI:** workflows desta alteração devem ser confirmados após a execução; não assumir sucesso sem estado final.
- **Deployment/base de dados:** não publicado no Vercel; nenhuma alteração à base de dados.


### Correcção de CI — 2026-12-07 (narrowing do validador de relatório)

- Os workflows de `bd583b9`, `5646616` e `c7b40c5` falharam no gate TypeScript: o compilador não estreitou automaticamente os arrays após `some(item === null)`.
- Corrigido o retorno de `parseLocalDisplayReport` com type guards explícitos nos arrays reconstruídos; a validação de dados em runtime permanece inalterada.
- **Commit:** `61ebe831cf15247ec153d8a1d0fa6814458c4d37`.
- **Estado:** aguardar CI do commit de correcção; não declarar sucesso até os gates concluírem.


### Registo de intervenção — 2026-12-07 (limites defensivos para relatório local)

- **Alteração agrupada:** `parseLocalDisplayReport` limita o número de requisitos/lacunas/competências, comprimento de títulos e explicações, e intervalos de pesos, mantendo a reconstrução por lista de permissões. Isto reduz consumo excessivo de memória/renderização por dados corrompidos ou manipulados no `sessionStorage`.
- **Testes:** adicionados casos para listas acima do limite e campos de texto demasiado longos.
- **Commits:** `02e99fac7fcbea0170e4614af643c038047daa29` (limites no parser); `b0424b09742e74ba38e636ab2223d29a0366e72e` (testes).
- **CI anterior:** a correcção TypeScript `61ebe83` passou Unit tests, TypeScript, ESLint e Production build: https://github.com/al-alanga/gapskill/actions/runs/47821395827. O registo documental da correcção também passou: https://github.com/al-alanga/gapskill/actions/runs/47821434423.
- **CI deste bloco:** aguardar workflows de `02e99fa` e `b0424b0`; ainda não declarar o bloco verde.
- **GS-M1:** estimativa de progresso 68%. Continua bloqueado por identidade/RBAC no servidor, auditoria e consentimento persistentes, armazenamento privado e gestão de dados do titular.
- **Deployment/base de dados:** nenhum deployment intencional; nenhuma alteração à base de dados.


### Registo de intervenção — 2026-12-07 (limite total do relatório serializado)

- **Alteração:** `parseLocalDisplayReport` rejeita agora conteúdo serializado superior a 1.000.000 caracteres antes de chamar `JSON.parse`, para reduzir o custo de parsing de dados locais anormalmente grandes.
- **Teste:** adicionado caso que confirma a rejeição antes do parsing.
- **Ajuste de tipos:** o tipo local da página de resultados deixou de declarar `evidenceText` nos requisitos, alinhando-o com o contrato minimizado efectivamente guardado.
- **Commits:** `3d3e6595405432c903450b209c1602a5966386fa` (limite do parser), `99e939475715036f808b97dbfa2c462e35c8e81c` (teste), `da1a86551d1390158b43370d976238e415a622a6` (tipo da página).
- **CI:** workflows dos commits `3d3e659` e `99e9394` estavam em execução; o workflow do ajuste de tipo ainda não estava visível na consulta. Aguardam-se os resultados finais.
- **GS-M1:** estimativa 70%; a camada de identidade/RBAC e a persistência segura continuam por implementar.
- **Deployment/base de dados:** sem deployment e sem alterações à base de dados.


## Execução contínua — exportação local do relatório

- **Data:** 2026-12-07.
- **Implementação:** adicionada opção para exportar o relatório minimizado como ficheiro JSON local na página de resultados; a acção não envia o ficheiro para servidor.
- **Privacidade:** actualizado o aviso para explicar que uma cópia exportada fica sob controlo da pessoa que a descarrega. A exportação é local e não substitui um mecanismo de exportação de conta ou de dados persistidos no servidor.
- **Commits:** `579e1be` (exportação do relatório); `7cd700c` (aviso de privacidade).
- **Validação:** CI dos commits recentes deve ser consultado antes de declarar os gates completos. Nenhum deployment foi iniciado e não houve alteração à base de dados.
- **Estado GS-M1:** continua aberto; autenticação, autorização de servidor, auditoria persistente, armazenamento privado e gestão de dados de conta ainda não estão concluídos.


### Registo de intervenção — 2026-12-07 (redesenho integral da landing page)

- **Alteração agrupada:** substituída a estrutura visual de `app/page.tsx` por uma landing page redesenhada: navegação responsiva com menu móvel, hero orientado ao valor do produto, painel ilustrativo explicitamente marcado como demonstração, resumo dos princípios, etapas, benefícios, FAQ e formulário de análise integrado.
- **Preservação funcional:** mantidos o endpoint `/api/analyze`, a versão do aviso de privacidade, a validação de consentimento, os limites de texto/ficheiro, a minimização do relatório e o encaminhamento para `/resultado`. A leitura automática de links continua explicitamente indisponível.
- **Integridade da comunicação:** a demonstração visual é identificada como ilustrativa; não afirma que dados de candidatos reais ou resultados medidos foram usados. O texto não promete contratação.
- **Commit:** `06f3393` — `Redesign GapSkill landing page and preserve analysis flow`.
- **Validação:** CI do novo commit deve concluir lint, TypeScript, testes e build antes de considerar a intervenção validada. Deployment não iniciado.
