# Recria o banco de teste e sobe API (8000) e front de producao (3300).
# Uso: .\scripts\subir-ambiente.ps1 [-Back "caminho\FreelAI-Back"] [-Front "caminho\FreelAI-Front"]
# Se a politica de execucao bloquear o script:
#   powershell -ExecutionPolicy Bypass -File .\scripts\subir-ambiente.ps1
param(
  [string]$Back = (Join-Path $PSScriptRoot "..\..\..\FreelAI-Back"),
  [string]$Front = (Join-Path $PSScriptRoot "..\..")
)
$ErrorActionPreference = "Stop"
$Back = (Resolve-Path $Back).Path
$Front = (Resolve-Path $Front).Path
$py = Join-Path $Back ".venv\Scripts\python.exe"
$saida = Join-Path $env:TEMP "freelai-e2e"
New-Item -ItemType Directory -Force $saida | Out-Null

if (-not (Test-Path $py)) { throw "Python do back nao encontrado em $py. Crie o venv do back (ver README)." }
if (-not (Test-Path (Join-Path $Back "scripts\preparar_demo.py"))) { throw "scripts\preparar_demo.py nao existe em $Back. Use a branch main ou develop do back." }
if (-not (Test-Path (Join-Path $Front "package.json"))) { throw "package.json do front nao encontrado em $Front. Use -Front para indicar o repositorio do front." }

# Portas ocupadas por servidores antigos fariam os testes rodarem contra codigo velho.
foreach ($porta in 8000, 3300) {
  if (Get-NetTCPConnection -LocalPort $porta -State Listen -ErrorAction SilentlyContinue) {
    throw "A porta $porta ja esta em uso. Rode .\scripts\parar-ambiente.ps1 antes."
  }
}

# 1) API com banco limpo (apaga e recria e2e.db, semeia as contas de demonstracao)
$apiProc = Start-Process -FilePath $py -WorkingDirectory $Back -PassThru `
  -ArgumentList "scripts\preparar_demo.py","--arquivo","e2e.db","--servir" `
  -RedirectStandardOutput (Join-Path $saida "back.log") -RedirectStandardError (Join-Path $saida "back.err") -WindowStyle Hidden

# 2) Front de producao apontando para a API real
$env:NEXT_PUBLIC_USE_MOCKS = "false"
$env:NEXT_PUBLIC_MODO_DEMO = "true"
$env:NEXT_PUBLIC_API_URL = "http://localhost:8000"
$env:NEXT_PUBLIC_APP_URL = "http://localhost:3300"
Push-Location $Front
if (Test-Path ".next") { Remove-Item -Recurse -Force ".next" }
# O npm escreve avisos (npm notice) em stderr; no PowerShell isso viraria erro, entao so o codigo de saida vale.
$ErrorActionPreference = "Continue"
npm run build 2>&1 | Out-Host
$codigoBuild = $LASTEXITCODE
$ErrorActionPreference = "Stop"
Pop-Location
if ($codigoBuild -ne 0) { throw "O build do front falhou (codigo $codigoBuild). Rode npm install no front e tente de novo." }
Start-Process -FilePath "npm.cmd" -WorkingDirectory $Front -ArgumentList "start","--","-p","3300" `
  -RedirectStandardOutput (Join-Path $saida "front.log") -RedirectStandardError (Join-Path $saida "front.err") -WindowStyle Hidden

# 3) Espera os dois responderem; se o back morrer, mostra o erro em vez de esperar o tempo todo
function Esperar($url, $processo) {
  for ($i = 0; $i -lt 180; $i++) {
    try { Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 2 | Out-Null; return } catch { Start-Sleep 2 }
    if ($processo -and $processo.HasExited) {
      Write-Host (Get-Content (Join-Path $saida "back.err") -Tail 20 -ErrorAction SilentlyContinue | Out-String)
      throw "O back encerrou antes de responder (veja $saida\back.err)."
    }
  }
  throw "Nao respondeu: $url (logs em $saida)"
}
Esperar "http://127.0.0.1:8000/health" $apiProc
Esperar "http://127.0.0.1:3300/login" $null
Write-Host "Ambiente pronto: API 8000, front 3300 (logs em $saida)"
