# First use / Primeiro uso

This is a prerelease. No AI subscription or API key is needed for the local demo. You need Git, Node.js 22+ and npm; dependency installation requires internet access.

```sh
git clone --branch feature/core-skills-v02 https://github.com/luizgustavomotadasilva8-star/osama-agentkit.git
cd osama-agentkit
npm install
npm run demo
```

The demo uses temporary projects and removes them afterward. It validates the catalog, installs and removes a single skill for both providers, and checks refusal to overwrite. It does not launch either agent.

To try a real project, create a fresh empty directory outside AgentKit, then run from the AgentKit root:
```sh
node dist/cli.js install claude project-architect /path/to/project --dry-run
node dist/cli.js install claude project-architect /path/to/project
node dist/cli.js doctor claude project-architect /path/to/project
```
Replace claude with codex for Codex. Open that project in the corresponding agent, inspect the installed skill, and ask the agent to use it on a small test task. Record provider/version, whether discovery worked, what happened, and any error. Runtime integration is not yet verified. Use a disposable test project and never disclose secrets or client data.

## Português
Clone a branch de revisão, instale as dependências e execute npm run demo. O exemplo utiliza pastas temporárias, sem chamar modelos ou modificar seus projetos existentes. Para testar um agente real, instale a skill em um projeto descartável e verifique se o agente a reconhece. Informe a versão, o resultado e eventuais erros através de uma issue. A demonstração local não comprova descoberta pelo agente.

See [installation](install.md) and [evaluation protocol](benchmark.md).
