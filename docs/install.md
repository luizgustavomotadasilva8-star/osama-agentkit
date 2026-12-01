# Local skill installation / Instalação local
From the AgentKit repository root, after npm install and npm run build:
```sh
node dist/cli.js install claude project-architect /path/to/project --dry-run
node dist/cli.js install claude project-architect /path/to/project
node dist/cli.js doctor claude project-architect /path/to/project
node dist/cli.js remove claude project-architect /path/to/project --dry-run
node dist/cli.js remove claude project-architect /path/to/project
```
Replace claude with codex for the Codex project directory. The project must exist. Quote paths containing spaces. Installation creates one skill directory and a local checksum marker; it does not run the skill, change account settings or overwrite an existing skill. Removal only permits an unchanged, marked installation with no extra files. A failed write can leave a partial directory: inspect manually before retrying. This tool assumes a trusted local filesystem without concurrent modifications; it is not a sandbox. Supporting files and global installation are not supported. Doctor inspects filesystem state, not provider runtime or authentication. Actual agent discovery and invocation require a separate smoke test.
References:
- Claude Code: https://code.claude.com/docs/en/skills
- Codex: https://developers.openai.com/codex/skills

## Português
Execute os comandos na raiz do AgentKit após instalar e compilar. Substitua /path/to/project por uma pasta existente e use aspas se houver espaços. Use --dry-run para simular. A instalação não sobrescreve skills existentes; a remoção recusa arquivos alterados ou adicionais. Doctor verifica apenas o estado local dos arquivos. O carregamento efetivo no agente ainda precisa ser testado.
