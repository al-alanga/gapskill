# GapSkill — Especificação funcional de produto
Versão 1.0 · Documento-base para desenvolvimento · Escopo completo.

## 1. Visão e proposta de valor

Plataforma web mobile-first em que pessoas comparam o CV com oportunidades de emprego de várias fontes. Cada vaga é decomposta em competências explícitas e implícitas e num grafo de tarefas/subtarefas práticas. A plataforma mede lacunas inicialmente a partir das evidências do CV e, através de diagnósticos e exercícios, confirma ou corrige níveis. Os resultados alimentam planos personalizados com cursos gravados, turmas ao vivo, aulas privadas, simuladores, relatórios e créditos.

Unidade de valor: a vaga-alvo — “o que me falta para ser candidato forte a esta vaga”.

## 2. Modelo operacional e limites

- A empresa proprietária é a única entidade que vende, cobra, presta contas e responde ao estudante.
- Consultores são subcontratados pré-seleccionados e integrados pelo backoffice; não têm perfil público, preço próprio ou alunos próprios na plataforma.
- O site público tem formulário de manifestação de interesse para colaboradores; submeter interesse não cria conta de consultor nem promete contratação.
- Cobertura de profissões e sectores desde o início, com profundidade variável.
- Pagamentos previstos: M-Pesa API e transferência bancária com comprovativo.
- A candidatura ocorre na fonte original da vaga. Não há promessa de contratação.
- Pontuação de aderência neutra: não depende de pagamento, compra ou parceria comercial.

## 3. Perfis e controlo de acesso

| Perfil | Responsabilidade | Área |
|---|---|---|
| Visitante | Consultar conteúdo e iniciar análise gratuita | Site público |
| Estudante | Gerir CV, analisar vagas, comprar e estudar | Portal do estudante |
| Consultor | Preparar e ministrar aulas atribuídas | Portal do consultor |
| Gestor de consultores | Recrutar, avaliar, contratar e acompanhar consultores | Backoffice |
| Coordenação pedagógica | Validar rubricas, avaliações, grafos e qualidade | Backoffice |
| Operações e agenda | Gerir turmas, calendário, atribuições e substituições | Backoffice |
| Financeiro | Reconciliar pagamentos/créditos e pagar consultores | Backoffice |
| Suporte | Apoiar estudantes e tratar reclamações | Backoffice |
| Administrador | Configuração, permissões e auditoria | Backoffice |

Implementar RBAC no servidor e na base de dados, não apenas ocultar elementos na interface. Operações sensíveis deixam trilho de auditoria.

## 4. Módulos funcionais

### M1 — Conta e perfil do estudante
Registo por email ou telefone, verificação OTP por SMS/WhatsApp; dados pessoais, província/cidade, interesses, objectivos de carreira e disponibilidade; consentimento explícito para CV/dados com data e versão dos termos; consulta, exportação e apagamento de dados.

### M2 — Leitura e estruturação do CV
Upload PDF, Word e imagem/foto/scan; português e inglês. Extrair experiência, formação, competências, ferramentas, certificações, idiomas e projectos. Cada competência inclui nível estimado, evidência textual de origem e confiança. O estudante confirma/corrige/acrescenta competências antes da análise. Versionar CVs e assinalar baixa confiança.

### M3 — Motor de vagas
Entradas: fontes públicas respeitando termos; feeds/acordos com empregadores e agências; colagem de link/texto pelo utilizador; inserção manual pela equipa. Normalizar título, empresa, local, contrato, datas, fonte e link original; deduplicar; manter estado activa/a expirar/encerrada e data-limite; classificar por segmento, família e senioridade; catálogo pesquisável, filtros e alertas.

### M4 — Desconstrução da vaga e conhecimento de cargos
Produzir competências explícitas e implícitas e grafo de tarefas/subtarefas com ferramenta, nível exigido, frequência e criticidade. Reutilizar famílias de cargos e adaptar por vaga. Taxonomia com códigos internos mapeáveis a ESCO/O*NET. Revisão humana pela coordenação; grafos versionados com estado rascunho/validado/obsoleto e autor da revisão.

### M5 — Mapa de lacunas e pontuação
Para cada par estudante–vaga: aderência global; nível exigido e do estudante por competência/tarefa; distância, criticidade e confiança (CV ou verificada); estados atendida, lacuna parcial, lacuna total e não verificada; prioridade, tempo e esforço estimados. Resumo gratuito com aderência e lacunas críticas; relatório detalhado pago. Antes do diagnóstico, não afirmar baixa eficácia; evidência documental deve estar identificada como tal.

### M6 — Diagnóstico e avaliação
Testes curtos e exercícios práticos por competência/tarefa; banco versionado de questões/itens com dificuldade; actualizar mapa quando nível é confirmado; reavaliar após trilha e comparar antes/depois. Integridade: limites de tentativas, aleatoriedade e tempo.

### M7 — Simuladores técnicos
Exercícios por tarefa do grafo (folhas de cálculo, lançamentos contabilísticos, atendimento, relatórios, análise de dados). Usos: diagnóstico, treino e prova de evolução. Correcção automática quando possível e rubrica humana quando necessário. Registar tentativas, tempo e desempenho. Acesso por tentativa/créditos, pacote ou assinatura.

### M8 — Prescrição e planos
Montar plano por vaga-alvo a partir das lacunas: cursos, turmas, aulas privadas e simuladores. Respeitar prazo da vaga: oferecer turmas que terminem antes do prazo ou assinalar incompatibilidade. Modos rápido (lacunas críticas), completo e por orçamento/créditos. Compra integral com eventual desconto ou por itens. Acompanhar progresso e recalcular se a vaga ou o nível mudar.

### M9 — Catálogo de formação
Cursos gravados, turmas ao vivo com calendário e aulas privadas por marcação. Microcursos personalizados combinam módulos existentes e aulas ao vivo a partir do grafo. Gravações/materiais podem ser convertidos em cursos conforme contratos e propriedade intelectual.

### M10 — Turmas e calendário
Turmas com tema, tarefas cobertas, nível, datas, duração, preço, mínimo/máximo, consultor e suplente. Lista de espera por competência; ao atingir mínimo, abrir turma e atribuir consultor. Abaixo do mínimo na data de corte, cancelar com reembolso em créditos ou reagendar; acima do máximo, abrir segunda turma. Nivelar com base no diagnóstico. Reposição conforme regra. Calendário com lembretes por WhatsApp/SMS/email.

### M11 — Aulas ao vivo
Videoconferência integrada ou serviço externo; presença registada, chat, materiais e gravação. Exercícios ligados a simuladores. Pós-aula: avaliação do estudante e registo do consultor, alimentando relatório e grafo. Duração mínima e tolerância de atraso determinam se a aula conta como dada.

### M12 — Relatórios e certificados
Relatório gratuito e completo por vaga-alvo; evolução antes/depois; passaporte de competências com estados declarada/verificada, link partilhável, código/QR e validade; PDF com identidade visual.

### M13 — Créditos e carteira
Moeda interna única; preço em créditos e, quando aplicável, MZN. Pacotes com bónus e assinaturas com créditos mensais. Carteira com saldo, extracto e origem de cada movimento (compra, bónus, reembolso, consumo, expiração). Política configurável de validade/reembolso e avisos de expiração. Reservar créditos na inscrição e consumir apenas quando a aula/serviço ocorrer; devolver automaticamente se a plataforma cancelar.

### M14 — Pagamentos
**M-Pesa API:** referência única por pedido, confirmação por callback, estados pendente/confirmado/falhado/expirado/reembolsado, idempotência e reconciliação diária. Confirmar onboarding e documentação do operador.
**Transferência bancária:** pedido com referência e dados bancários; upload de comprovativo; fila financeira para aprovar/rejeitar/pedir correcção; controlar duplicados e divergências; não libertar créditos/serviço antes de aprovação manual.
**Comum:** recibo/factura conforme enquadramento, registo contabilístico único, política de reembolso e antifraude básico.

### M15 — Alertas e comunicação
Email, SMS, WhatsApp e notificações no portal. Alertas para novas vagas, prazos, turmas, aulas, resultados, pagamentos e expiração de créditos. Preferências por canal; consentimento de marketing separado de mensagens transaccionais.

### M16 — Site público e aquisição
Páginas indexáveis por cargo/vaga analisada geradas a partir de famílias/grafos; análise gratuita sem registo completo com captura de lead no passo seguinte; formulário de interesse de consultores; conteúdo institucional, FAQ, termos e privacidade; origem UTM e funil.

### M17 — Backoffice de consultores
Fluxo: interesse → triagem → avaliação → contratação → onboarding → operação → fecho/pagamento → avaliação contínua → suspensão/desligamento. Interesse inicial não cria conta. Triagem para pré-aprovado/lista de reserva/recusado; avaliação técnica e aula-teste com rubrica (idealmente dois avaliadores); contrato, regime, nível e tipos de aula autorizados; onboarding; atribuição segundo competência, nível, disponibilidade, conflitos, carga, avaliação e pontualidade; proposta aceite em 24–48h; suplente; perfil agregado da turma, nunca CVs completos. Registar presença/aula e avaliação. Fecho periódico com pré-nota, contestação, aprovação por utilizador financeiro distinto e pagamento comprovado. Suspensão/desligamento revoga acesso e trata turmas, materiais e saldo.

Regimes de remuneração: A — valor fixo por aula/hora segundo tabela e nível; B — base mais bónus de lotação/avaliação, com critérios escritos e histórico de vigência. Os valores exemplificativos do documento original não são tarifas aprovadas. Rever enquadramento laboral local antes de operar.

### M18 — Backoffice de operações e conteúdo
Vagas e duplicados; famílias, taxonomia e grafos versionados; banco de questões e simuladores; cursos, turmas, preços e pacotes; utilizadores, suporte e reclamações; configurações de preços, cancelamentos, validade de créditos e regimes de remuneração.

### M19 — Analítica e indicadores
Funil visitante → análise → registo → diagnóstico → compra; receita por produto; créditos emitidos/consumidos/expirados; margem e lotação por turma; skills sem oferta; avaliações, cancelamentos, reposições e tempo de suporte; evolução e lacunas fechadas.

## 5. Jornada principal do estudante

1. Descobre uma vaga ou cola uma oportunidade.
2. Regista-se/verifica a conta e envia CV; confirma as competências extraídas.
3. Recebe resumo gratuito de aderência.
4. Desbloqueia relatório detalhado.
5. Realiza diagnóstico para verificar lacunas.
6. Recebe plano compatível com o prazo da vaga.
7. Compra o plano ou itens.
8. Estuda, pratica e participa nas aulas.
9. Faz reavaliação e recebe relatório de evolução/passaporte.
10. Recebe alertas de novas vagas compatíveis e reinicia o ciclo.

## 6. Entidades de domínio

- Identidade: Utilizador, Perfil, Papel, Permissão, Consentimento, SessãoAuditoria.
- CV: Estudante, CV, VersãoCV, CompetênciaDeclarada, Formação, Experiência, Certificação.
- Vagas/conhecimento: Fonte, Vaga, VagaDuplicado, FamíliaDeCargos, Competência, TarefaGrafo, VersãoGrafo.
- Lacunas/avaliação: VagaAlvo, MapaLacunas, LacunaItem, Diagnóstico, ItemQuestão, TentativaDiagnóstico, Simulador, TentativaSimulador, Reavaliação.
- Formação: Curso, Módulo, Turma, Inscrição, ListaEspera, Aula, PresençaAluno, AvaliaçãoAula, Gravação, Material, PlanoCapacitação, PlanoItem.
- Consultores: Interessado, Candidatura, AvaliaçãoConsultor, Consultor, Contrato, Regime, TabelaValores, Disponibilidade, Atribuição, RegistoAula, PreNotaPagamento, PagamentoConsultor, Incidente.
- Financeiro: Produto, Preço, Pedido, PagamentoMpesa, ComprovativoTransferência, Carteira, MovimentoCrédito, PacoteCréditos, Assinatura, Recibo, Reembolso.
- Comunicação/analítica: Alerta, Notificação, PreferênciaCanal, EventoFunil.

Ligações essenciais: Estudante ↔ VagaAlvo ↔ MapaLacunas ↔ PlanoCapacitação ↔ Inscrição/Pedido; Turma ↔ Aula ↔ RegistoAula ↔ PreNotaPagamento; TarefaGrafo ↔ Curso/Módulo/Turma/Simulador.

## 7. Requisitos transversais e não funcionais

- Mobile-first, baixo consumo de dados, carregamento rápido e uploads resilientes.
- Português como idioma base, arquitectura preparada para inglês.
- Autenticação robusta, criptografia em trânsito/repouso, RBAC, auditoria e backups testados.
- CVs como dados sensíveis: consentimento versionado, minimização, retenção/apagamento definidos e acessos limitados.
- Ledger financeiro imutável, rastreável e reconciliável.
- Observabilidade de pagamentos, aulas e filas de revisão.
- Acessibilidade: contraste, tamanho de texto e teclado.
- Controlo de custo de IA: cache por família de cargos, limites por utilizador e processamento em lote.
- Fontes de vagas respeitam termos de uso; preferir feeds/acordos a scraping.
- Definir metas de disponibilidade/desempenho por serviço antes de produção.

## 8. Integrações previstas

M-Pesa Vodacom Moçambique; videoconferência/streaming; SMS/WhatsApp Business/email; OCR para CVs e comprovativos; modelo de linguagem com revisão humana; armazenamento de ficheiros cifrado e controlado; fontes de vagas; facturação/contabilidade conforme exigências fiscais.

## 9. Indicadores de sucesso

Conversão análise → registo → diagnóstico → compra; receita por estudante/vaga; créditos emitidos, consumidos e expirados; lotação/margem/cancelamento de turmas; avaliações e reposições; lacunas fechadas; cobertura de competências sem oferta; tempo até abertura de turma; precisão de CV/vaga com amostragem humana; tempo entre aula dada e pagamento.

## 10. Riscos e mitigação

- CV/OCR impreciso: revisão do estudante, confiança explícita e testes com documentos reais.
- Scraping bloqueado/fora de termos: feeds, acordos, colagem e inserção manual.
- Decomposição incorrecta: famílias validadas, versionamento e fila humana.
- Falta de consultores/conteúdo: lista de espera, suplentes e gravações reutilizáveis.
- Fraude de comprovativos: reconciliação, duplicados, divergência de valores e aprovação segregada.
- Promessa enganosa: linguagem controlada, sem garantia de emprego.
- Privacidade: acesso mínimo, consentimento, retenção e cifragem.
- Risco laboral: contratos e regimes revistos juridicamente.
- Custo IA: cache, quotas e validação por lotes.
- Turmas vazias: mínimo/máximo, data de corte e regras claras.
- Créditos/reclamações: política transparente e contabilidade correcta.

## 11. Decisões em aberto — não inventar valores

Política de validade/reembolso/conversão/bonificação de créditos; preços iniciais; remuneração A/B por nível; fontes prioritárias e acordos; videoconferência/gravação; facturação/IVA/retenções; enquadramento legal de dados e subcontratados; critérios do regime B; lotação e datas de corte de turmas; passaporte e dados partilháveis; marca/domínio final.

## 12. Glossário

- **Vaga-alvo:** oportunidade usada como referência do plano.
- **Grafo de tarefas:** tarefas/subtarefas práticas ligadas a competências e conteúdos.
- **Família de cargos:** conhecimento reutilizável de um tipo de cargo.
- **Lacuna:** diferença entre nível exigido e nível evidenciado/verificado.
- **Baixa eficácia:** lacuna parcial confirmada por diagnóstico.
- **Passaporte de competências:** documento verificável de competências declaradas e verificadas.
- **Crédito:** unidade interna usada para consumir serviços.
