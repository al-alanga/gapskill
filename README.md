# GapSkill — Plataforma de Inteligência de Competências

A GapSkill compara o CV de uma pessoa com uma vaga concreta, identifica evidências e lacunas de competências, confirma níveis por diagnóstico prático e transforma os resultados num plano de capacitação profissional.

> Princípio central: a vaga-alvo é a unidade de intenção e de valor. A promessa é preparação com evidência verificável — nunca garantia de contratação.

## Documento de referência

- [Especificação funcional](docs/PRODUCT_SPEC.md)
- [Arquitectura](docs/ARCHITECTURE.md)
- [Roadmap por dependências](docs/ROADMAP.md)

Estes documentos orientam alterações funcionais, dados, interfaces e testes.

## Modelo operacional

- Uma única empresa vende, cobra, presta contas e responde pela qualidade perante o estudante.
- Consultores são subcontratados geridos pela equipa interna; não têm marketplace público, preço próprio nem acesso aos CV completos.
- O site público permite iniciar análise e recolher manifestações de interesse para colaboração; não cria automaticamente contas de consultor.
- A plataforma cobre profissões e sectores desde o início, com profundidade variável.
- Pagamentos previstos: M-Pesa por API e transferência bancária com comprovativo e aprovação financeira manual.
- Candidaturas a empregos continuam na fonte original; não existe promessa de contratação.
- A pontuação de aderência não depende de pagamento ou parceria.

## Stack existente

- Next.js App Router, React 19 e TypeScript
- Tailwind CSS
- Rotas API
- Extracção de PDF/DOCX
- Motor determinístico de competências, preparado para evolução controlada para OCR e IA

Começar como aplicação modular única; separar ingestão, IA e vídeo apenas quando necessário.

## Comandos

    npm install
    npm run dev
    npm run lint
    npm run typecheck
    npm run build

## Estado técnico

A base inicial contém página pública, endpoint de análise, extracção de documentos e motor preliminar. Não assumir que persistência, autenticação, pagamentos, WhatsApp, diagnóstico verificado ou formação estão completos. A interface deve distinguir demonstrações, análises efectivamente executadas e funcionalidades não configuradas; nunca apresentar dados simulados como resultados reais.

## Regras de desenvolvimento

1. Ler a especificação e o roadmap antes de alterar um domínio.
2. Preservar privacidade por defeito, consentimento versionado e RBAC.
3. Não libertar créditos/serviços de uma transferência antes da aprovação manual.
4. Não classificar lacunas como baixa eficácia sem diagnóstico; antes disso, marcar como não verificada.
5. Respeitar a data-limite da vaga na prescrição.
6. Manter movimentos financeiros rastreáveis, imutáveis e reconciliáveis.
7. Minimizar o acesso do consultor a dados pessoais; partilhar apenas o perfil agregado da turma.
8. Validar famílias de cargos e grafos de tarefas com revisão humana.
9. Respeitar termos de uso das fontes de vagas; privilegiar feeds e acordos.
10. Não publicar em produção nem alterar dados reais sem autorização explícita.


## Modelo de milestones e publicação

O desenvolvimento é agrupado em milestones funcionais. Cada milestone fechado é um ponto candidato a deployment; pequenas correcções são acumuladas no bloco em curso e não originam deployments isolados. A publicação requer critérios de qualidade verificados e autorização aplicável.

Consultar [Roadmap de Milestones e Deployments](docs/ROADMAP.md) para os blocos GS-M0 a GS-M11, dependências, gates de qualidade, critérios de fecho e processo de verificação pós-deployment.
