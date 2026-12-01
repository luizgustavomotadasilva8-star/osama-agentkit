# OSAMA AgentKit · Auditoria da landing page V2.1

**Parecer:** a landing está pronta para revisão do mantenedor. A matriz de navegador e a CI da implementação passaram. A publicação depende da aprovação visual do mantenedor e da revisão manual de acessibilidade descrita abaixo.

![As três identidades em capturas reais do Chromium a 1440 px](qa/images/themes.webp)

| Referência | Revisão ou evidência |
| --- | --- |
| Base auditada | `9615ef07986a52b4de825b2293e85914df7bbbe1` |
| Implementação visual e testes de navegador | `87a9e1df7a148d82af26c766662065226570308b` |
| Código da página usado na matriz final | `b7bab52c49ab477568ccfe95c7b9547d78e8b10c` |
| Linha de desenvolvimento | [feature/core-skills-v02 · PR #1](https://github.com/luizgustavomotadasilva8-star/osama-agentkit/pull/1) |
| Resultados por viewport | [Dados brutos](qa/results.json) · [Verificador](qa/check_browser.py) |

## A. Estado encontrado

A implementação original já resolvia o idioma a partir de uma preferência salva ou do navegador. Alterava o título, a descrição e os atributos acessíveis, utilizava atribuição de texto sem injeção de HTML e protegia o acesso a armazenamento. A página em inglês e os comandos eram utilizáveis com JavaScript desativado. As três paletas tinham nove tokens cada. Os sete testes de internacionalização originais passaram localmente, assim como a suíte completa de 39 casos em Linux.

A auditoria cobriu a especificação, as traduções, os temas, os contrastes, os quatro arquivos da página, o teste de internacionalização e os dez arquivos `skills/*/SKILL.md`. Também foram comparados o guia de primeiro uso, as bandeiras, o manifesto do pacote, o workflow, os logs de CI e a lista de arquivos rastreados.

| Achado e impacto | Intervenção | Reteste |
| --- | --- | --- |
| A 1440 px, os links do menu tinham 22 px de altura e o botão de cópia, 30 px. No celular, isso reduzia a área de toque. | Alvos de pelo menos 44 × 44 CSS px para links e botões visíveis no fluxo. | Medição dos retângulos em 12 combinações e repetição com fonte raiz a 200%. |
| A grade de três colunas deixava uma skill sozinha na última linha. Para comparar descrições, era preciso percorrer cartões em duas direções. | Índice de dez linhas em ordem de leitura, com nome, descrição e link para o arquivo de cada skill. | Conferência dos dez identificadores, destinos, foco e leitura das linhas em telas estreitas. |
| As setas tipográficas de saída apareceram como quadrados na prévia inicial. | Ícones vetoriais locais, decorativos e independentes das fontes instaladas. | Inspeção visual da prévia e dos nomes expostos pela árvore de acessibilidade. |
| Na primeira abertura com uma preferência diferente do inglês, alguns controles exibiam uma cor intermediária. | Transições de 300 ms habilitadas somente após seleção explícita. | Teste de regressão de inicialização e capturas nos três idiomas. |
| A seção técnica tinha título apenas acessível e quatro números visualmente dissociados da fonte. | Título visível, link para a execução histórica e lista semântica de termos e valores. | Conferência dos logs da execução vinculada e da árvore de acessibilidade. |

## B–C. Decisões de composição e implementação

A entrada principal conduz ao primeiro uso. O slogan internacional ocupa o título da página, com a redação aprovada para cada idioma. A linha final em serifa itálica dá ao verbo de conclusão uma forma própria. O texto ao lado identifica o produto, o uso local e a natureza das evidências.

O símbolo existente `[ / ]` reaparece em uma ilustração vetorial de placas em camadas. A peça é uma interpretação gráfica da marca, decorativa para tecnologias assistivas. O terminal abaixo conserva os quatro comandos e suas legendas. O catálogo funciona como índice de arquivos, o início rápido apresenta um bloco copiável, e o rodapé mantém documentação e autoria independente.

A cor de fundo, as superfícies, a ilustração, as ações, os links, a seleção e o foco acompanham o idioma. Mantivemos os nove tokens de cada tema e as 59 chaves de cada idioma. As decisões de redação ficaram no catálogo JSON e em seu espelho estático. A dimensão de versão V2.1 refere-se à landing. O pacote de software continua identificado como candidato 0.2.0.

A página utiliza HTML, CSS, JavaScript clássico e recursos locais. Os ícones e a ilustração compartilham os tokens. O visitante pode abrir a página sem instalar dependências. A preferência explícita usa a chave existente `osama-agentkit.locale.v2`. A integração com a área de transferência depende dos recursos e das permissões do navegador.

## D–E. Testes e correções

A matriz usou Chromium headless 158.0.8127.0 em Linux, Playwright Python 1.62.0 e axe-core 4.14.1. Cada linha usou um contexto de navegador novo, com idioma configurado, carregamento HTTP local e inspeção do documento renderizado. Também abrimos a prévia visual do ambiente, examinamos a árvore de acessibilidade e trocamos inglês por português. A matriz usa emulação de tamanho de viewport, sem equivalência presumida a aparelhos físicos.

| Viewport em CSS px | Português do Brasil | Inglês | Espanhol |
| --- | --- | --- | --- |
| 320 × 740 | Passou | Passou | Passou |
| 390 × 844 | Passou | Passou | Passou |
| 768 × 1024 | Passou | Passou | Passou |
| 1440 × 900 | Passou | Passou | Passou |

Em cada célula, foram conferidos idioma, tema, título, descrição, textos e nomes localizados, estado selecionado, âncoras, recursos carregados e console. Os retângulos dos links, botões e blocos principais foram comparados para encontrar colisões e elementos cortados. O teste repetiu as medições com fonte raiz a 200%. As 12 capturas de página inteira receberam inspeção visual. Os registros finais têm zero erros JavaScript, falhas de recurso, ocorrências de overflow horizontal ou colisões detectadas. O axe retornou zero violações e zero verificações incompletas para as regras A/AA executadas.

| Fluxo | Evidência |
| --- | --- |
| Seis transições entre idiomas | Enter e Espaço ativaram os controles. Permaneceram o foco, a âncora, a posição de rolagem testada e a mesma instância do documento. Comandos e URLs mantiveram o conteúdo original. |
| Preferência | Preferência válida sobreviveu à recarga. Entrada inválida retornou ao idioma do navegador. O idioma regional pt-PT resolveu para pt-BR com armazenamento bloqueado por simulação. |
| Teclado | O link de salto recebeu o primeiro Tab e Enter moveu o foco para o conteúdo. A sequência completa de controles visíveis teve foco identificável. |
| Cópia | Escrita e leitura reais da área de transferência, com permissão no contexto de teste. O bloco copiado coincidiu integralmente com o texto da página. A recusa simulada exibiu a mensagem no idioma ativo. |
| Movimento | A emulação de movimento reduzido retornou duração de transição zero e navegação por âncora imediata. |
| JavaScript desativado | Documento em inglês, catálogo com dez itens, comandos legíveis e navegação até o início rápido. Os controles dependentes de script ficaram ocultos. |
| Recursos e destinos | Todos os recursos solicitados no HTTP local responderam. Os 17 destinos externos, contando repetições, coincidiram com a base. Os dez caminhos de skills existem no checkout. PR e execuções foram consultados no GitHub. |
| Abertura local | Abertura por arquivo no Chromium conferida nos três idiomas, com título, dez links, bandeiras carregadas e geometria da ilustração. |
| Desempenho | Na matriz HTTP local, a Navigation/Resource Timing registrou 50.151 bytes decodificados por carga contabilizada, zero requisições externas e 36–78 ms até o evento de carga, com mediana de 45 ms. A medição precedeu a injeção do axe. Rede móvel e Core Web Vitals de campo seguem sem medição. |

### Contraste observado

Razões recalculadas a partir dos estilos computados no Chromium, após a inicialização do idioma. Os números arredondados são relações de luminância entre primeiro plano e fundo.

| Par renderizado | PT-BR | EN | ES |
| --- | ---: | ---: | ---: |
| Texto no fundo da página | 18,62 | 18,57 | 18,55 |
| Rótulo da ação principal no botão | 11,17 | 8,11 | 7,35 |
| Nota do terminal no painel | 10,05 | 9,68 | 10,00 |
| Comando no painel | 10,23 | 7,18 | 6,70 |
| Rótulo da seção de contribuição no painel | 12,07 | 6,44 | 12,25 |

O alvo de 44 px é uma escolha da especificação do projeto. Os critérios consultados incluem contraste de texto, ampliação e tamanho mínimo de alvos. [Contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Ampliação do texto](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [Tamanho mínimo do alvo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### Regressões encontradas durante o refinamento

1. Com o texto ampliado, o seletor, títulos longos, identificadores e alguns valores de evidência ultrapassavam a largura disponível. A composição agora utiliza consultas ao tamanho do contêiner, quebras de texto e redistribuição de controles. As 12 células passaram no reteste.
2. Um ponto extra nos identificadores gerou caminhos incorretos para as dez skills na primeira montagem do índice. A conferência contra o disco detectou o erro. Foi corrigido antes do primeiro commit remoto da V2.1. O teste também compara os comandos com o guia de primeiro uso.
3. Uma verificação de rolagem encontrou deslocamento de 6 px após navegação por âncora. A navegação imediata estabilizou o foco e a posição nas seis transições.
4. A primeira CI da V2.1 encontrou uma falha real no novo teste sob Windows. A expressão do teste assumia finais de linha LF ao extrair o bloco Markdown. O teste passou a normalizar CRLF na leitura dos dois arquivos, como o navegador faz com o texto HTML. A nova CI passou em ambos os sistemas. [Execução com a falha](https://github.com/luizgustavomotadasilva8-star/osama-agentkit/actions/runs/46579309302)

### CI e verificações locais

| Revisão avaliada | Linux | Windows | Demonstração local |
| --- | --- | --- | --- |
| Evidência histórica exibida na landing | 32 de 32 | 30 de 32, 2 ignorados | Passou nos dois sistemas. [Execução nº 10](https://github.com/luizgustavomotadasilva8-star/osama-agentkit/actions/runs/46570050938) |
| Base V2 indicada na missão | 39 de 39 | 37 de 39, 2 ignorados | Passou nos dois sistemas. [Execução indicada](https://github.com/luizgustavomotadasilva8-star/osama-agentkit/actions/runs/46576539832) |
| V2.1, implementação b7bab52 | 41 de 41 | 39 de 41, 2 ignorados | Passou nos dois sistemas. [Execução nº 20](https://github.com/luizgustavomotadasilva8-star/osama-agentkit/actions/runs/46579493772) |

Os dois casos ignorados no Windows verificam diretórios simbólicos de skills e do provedor. A condição de skip já existia. Localmente, Node.js 24.22.3 executou `npm test` com 41 aprovados e `npm run demo` com dez skills e os dois ciclos locais de instalação. A CI usa Node.js 22. O resultado da demonstração cobre operações de arquivo. A descoberta das skills por agentes e eventuais ganhos de qualidade ou produtividade requerem evidência própria.

## F. Aplicação das dez skills

Um responsável aplicou diretamente as instruções dos dez arquivos e integrou o resultado. A avaliação abaixo registra decisões observáveis e limites de cada instrução. O experimento comparativo com agentes independentes permanece sem execução.

| Skill | Decisão influenciada | Limite observado |
| --- | --- | --- |
| project-architect | Separar conteúdo estático, tokens, controlador e ensaio de navegador. Transformar a missão em fluxos observáveis. | O contrato geral precisou dos tamanhos, idiomas e estados explícitos da especificação. |
| visual-direction | Reutilizar a marca no desenho em camadas, priorizar o primeiro uso e atribuir função a cada cor. | A direção escrita precisou ser confrontada com capturas reais em três idiomas. |
| anti-generic-ui | Substituir cartões repetidos pelo índice e tornar a origem das métricas visível. | O julgamento de composição é editorial. Não houve estudo com visitantes. |
| responsive-audit | Medir 12 combinações, interseções e ampliação antes de aprovar o layout. | A skill descreve o procedimento. Foi necessário implementar um verificador de geometria. |
| accessibility-audit | Verificar foco, ordem, nomes dos controles, contraste, tamanho dos alvos e redução de movimento. | Os resultados automáticos e a árvore acessível deixam em aberto o uso com leitor de tela real. |
| code-review | Comparar caminhos das skills com o disco e comandos com o guia. Acompanhar as diferenças entre Linux e Windows. | A revisão local em Linux não revelou a diferença de finais de linha do checkout Windows. |
| context-handoff | Registrar revisões, logs, regressões, retestes, comandos e pendências. | Um relato sem SHA, captura ou resultado bruto seria difícil de reproduzir. |
| token-budget | Concentrar leitura nos contratos da landing, dez instruções, guia e evidências. Manter o núcleo fora da edição. | Não houve contagem comparável de tokens nem estimativa de economia. |
| agent-orchestrator | Ordenar auditoria, direção, implementação, ensaio e consolidação. Um integrador controlou os arquivos compartilhados e a atualização da branch. | A skill planeja coordenação. Não fornece execução nem avaliação independente de agentes. |
| release-audit | Conferir licença e versão, distinguir evidência histórica da atual, ler a CI por sistema e registrar a decisão de publicação. | A aprovação editorial, a experiência assistiva e a hospedagem definitiva precisam de avaliação própria. |

## G. Prontidão, reprodução e continuidade

O código e os materiais de revisão estão prontos para avaliação no PR. Para aprovação de publicação, resta testar a navegação e a leitura das mensagens dinâmicas com leitor de tela real, revisar a experiência em Safari/iOS e em um Android físico, e obter a decisão do mantenedor sobre a apresentação. A validação HTTP e visual ocorreu em ambiente de revisão. O desempenho de campo depende da futura hospedagem. A declaração de conformidade integral WCAG 2.2 AA continua em aberto.

Para reproduzir as verificações do pacote, execute na raiz do checkout:

```sh
npm install
npm test
npm run demo
```

Para repetir a matriz, use Python com Playwright instalado, Chromium e uma cópia de axe-core. As ferramentas de QA são opcionais e ficam fora das dependências da página e da CLI. Com o Chromium gerenciado pelo Playwright, omita o argumento `--browser`.

```sh
python docs/landing-v2/qa/check_browser.py \
  --browser /caminho/para/chromium \
  --axe /caminho/para/axe-core/axe.min.js \
  --output /caminho/para/resultados
```

O verificador cria um servidor de teste temporário na interface local e produz o JSON, as capturas integrais de 12 combinações e três capturas da abertura. O ZIP de revisão também inclui comparações da base e as 12 capturas integrais. Para abrir o site no pacote extraído, use `site/index.html`.

Se a revisão rejeitar o refinamento, o mantenedor pode usar commits de reversão na branch do PR, começando pelos registros de QA e seguindo para os commits visuais em ordem inversa. A referência anterior ao trabalho é `9615ef0`. O merge e a publicação continuam sob decisão do mantenedor.
