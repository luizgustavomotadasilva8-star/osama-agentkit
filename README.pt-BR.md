# OSAMA AgentKit
Protótipo inicial de ferramenta local para inspecionar skills reutilizáveis de agentes de IA. Não exige API paga para validar localmente.

Requisitos: Node.js 22+ e npm. Na raiz, execute `npm install`, `npm test`, `node dist/cli.js skills list` e `node dist/cli.js validate`.

O validador verifica nomes, metadados simples e instruções não vazias. Não interpreta YAML completo, não mede a qualidade das respostas de IA e ainda não possui adaptadores de provedores. Não há métricas de adoção comprovadas. Código produzido com assistência de IA deve ser revisado antes da publicação.
