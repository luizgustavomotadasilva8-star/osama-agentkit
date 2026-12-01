# OSAMA AgentKit
Ferramenta experimental local para skills reutilizáveis. A proposta 0.2.0 inclui dez fluxos de trabalho, validador estrutural e instalação local em projetos Claude Code e Codex. Não exige API paga para essas operações locais.
## Início rápido
Node.js 22+ e npm. Na raiz, execute `npm install`, `npm test`, `node dist/cli.js skills list` e `node dist/cli.js validate --json`.
Para simular instalação: `node dist/cli.js install codex project-architect /path/to/project --dry-run`.
Veja [instalação](docs/install.md) para os comandos de instalação, diagnóstico e remoção. Não sobrescreve skills existentes e opera apenas em skills de arquivo único.
A validação segue regras selecionadas de https://agentskills.io/specification, sem comprovar conformidade integral. O carregamento real nos agentes e a qualidade das respostas continuam pendentes.
Consulte [casos de avaliação](examples/evaluation-cases.md) e [arquitetura](docs/architecture.md). Não alegamos adoção externa. Mudanças assistidas por IA exigem revisão do mantenedor.

## Avaliação
Veja o [protocolo pareado](docs/benchmark.md). Ainda não há resultados reais de agentes.

## Experimente a demonstração
Execute `npm run demo` na cópia da branch de desenvolvimento. Veja o [guia de primeiro uso](docs/first-use.md). Envie feedback genuíno e relatos reproduzíveis; a demonstração não executa agentes.
