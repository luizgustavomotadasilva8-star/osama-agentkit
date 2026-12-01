# OSAMA AgentKit
Ferramenta experimental local para inspecionar skills reutilizáveis de agentes. A proposta 0.2.0 contém dez documentos de fluxo de trabalho e um validador estrutural. Não exige API paga para inspeção local.
## Início rápido
Requer Node.js 22+ e npm. Na raiz, execute `npm install`, `npm test`, `node dist/cli.js skills list` e `node dist/cli.js validate --json`.
O resultado JSON informa nomes, problemas e validade. Código de saída 0 indica validação sem problemas detectados, 1 indica falha e 2 indica comando não reconhecido.
A validação segue regras selecionadas de https://agentskills.io/specification, não comprova conformidade integral nem qualidade das respostas dos agentes. Integrações e avaliações com agentes reais continuam pendentes.
Consulte [casos de avaliação](examples/evaluation-cases.md) e [arquitetura](docs/architecture.md). Não alegamos adoção externa. Mudanças assistidas por IA exigem revisão do mantenedor.
