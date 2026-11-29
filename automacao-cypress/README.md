# Automação de testes do FreelAI (Cypress)

Projeto independente de testes de ponta a ponta. Não altera as dependências do front.

## Pré-requisitos (somente Windows, PowerShell 5.1)

- Node.js 20 ou superior (testado com 24) e npm.
- Python 3.12 ou superior.
- Os dois repositórios clonados lado a lado, na branch `main` (ou `develop`):
  `FreelAI-Back` e `FreelAI-Front`. Esta pasta (`automacao-cypress`) fica **dentro** de `FreelAI-Front`
  (ao lado do `package.json` do front). Se estiver em outro lugar, use `-Back` e `-Front` no script de ambiente.
- Back preparado uma vez: dentro de `FreelAI-Back`,
  `python -m venv .venv` e `.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt`.
- Front preparado uma vez: dentro de `FreelAI-Front`, `npm install`.
- Se o PowerShell bloquear scripts: `powershell -ExecutionPolicy Bypass -File .\scripts\subir-ambiente.ps1`.

## Executar

```powershell
npm install
.\scripts\subir-ambiente.ps1
npx cypress run
.\scripts\parar-ambiente.ps1
```

`subir-ambiente.ps1` recria `e2e.db` com as contas sintéticas (`maria@example.com`, `ana@example.com`,
`admin@example.com`, senha `senha-segura-123`), sobe a API na porta 8000 e o front de produção na 3300.
Ele recusa subir se as portas já estiverem ocupadas (rode `parar-ambiente.ps1`) e mostra o erro do back se ele cair.
Se o ambiente já estiver no ar, basta `npx cypress run`.

Modo interativo: `npx cypress open`. Outra URL do front: `$env:E2E_BASE_URL = "http://localhost:3300"`.

## Convenções

- Um arquivo `.cy.ts` por fluxo, com no mínimo um teste positivo e um negativo.
- O ID `TCxxxx` está no título do `it()` e é o mesmo da tabela do relatório.
- Cada teste é independente; o registro usa e-mails únicos com timestamp.
- Vídeo desligado; screenshot apenas em falha.
- `cy.aguardarTela()` espera a tela terminar de carregar antes de digitar ou clicar.

## Se o binário do Cypress não descompactar

Em alguns ambientes (pasta sincronizada pelo OneDrive, antivírus) a instalação do binário para na descompactação.
Aponte o cache para uma pasta curta, fora do OneDrive, antes de instalar e de rodar:

```powershell
$env:CYPRESS_CACHE_FOLDER = "C:\cy-cache"
npx cypress install
```

Se ainda assim falhar, baixe o zip de `https://download.cypress.io/desktop/13.17.0?platform=win32&arch=x64`,
extraia em `C:\cy-cache\13.17.0\Cypress` e rode `npx cypress verify`.

## Observação sobre o erro 418 do React

Dentro do runner do Cypress, o React acusa o erro de hidratação 418 porque o Cypress injeta um script no HTML.
No Chrome real a página não gera esse erro. Por isso `cypress/support/e2e.ts` ignora apenas esse erro; todo outro
erro não tratado da aplicação continua falhando o teste. É uma particularidade da ferramenta, não um defeito do site.

## Testes que usam o back diretamente

O TC0035 adianta o horário do serviço com `scripts/avancar_servico.py` do back (tarefa `avancarServico` em
`cypress.config.ts`) e confirma a conclusão pela API. Ele espera `FreelAI-Back` ao lado de `FreelAI-Front`, com o venv
criado; para outro local use as variáveis de ambiente `BACK_DIR` e `BACK_PYTHON`. Os testes de match, chat, acordo e Pix
consultam a API em `http://localhost:8000` (altere com `CYPRESS_API_URL`).
