param(
  [Parameter(Mandatory = $true)]
  [string]$BackupPath,

  [switch]$ConfirmOverwrite
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$environmentFile = Join-Path $PSScriptRoot '..\.env'
$environmentFile = [System.IO.Path]::GetFullPath($environmentFile)
$composeFile = Join-Path $PSScriptRoot '..\compose.yaml'
$composeFile = [System.IO.Path]::GetFullPath($composeFile)

if (-not $ConfirmOverwrite) {
  throw 'A restauração substitui tabelas existentes. Revise o backup e execute novamente com -ConfirmOverwrite.'
}

if (-not (Test-Path $environmentFile)) {
  throw 'Crie docker\.env a partir de docker\.env.example antes de executar a restauração.'
}

$resolvedBackupPath = (Resolve-Path $BackupPath).Path
if ([System.IO.Path]::GetExtension($resolvedBackupPath) -ne '.sql') {
  throw 'O arquivo de backup deve ter a extensão .sql.'
}
if ((Get-Item $resolvedBackupPath).Length -eq 0) {
  throw 'O arquivo de backup está vazio.'
}

function Invoke-Compose {
  param([string[]]$Arguments)

  & docker compose --env-file $environmentFile -f $composeFile @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "docker compose falhou com código $LASTEXITCODE."
  }
}

Push-Location $repositoryRoot
try {
  $containerRestorePath = "/tmp/burgerflow-restore-$([guid]::NewGuid().ToString('N')).sql"
  Invoke-Compose @('cp', $resolvedBackupPath, "db:$containerRestorePath")
  Invoke-Compose @(
    'exec',
    '-T',
    'db',
    'sh',
    '-c',
    "MYSQL_PWD=`"`$MYSQL_PASSWORD`" mysql -u `"`$MYSQL_USER`" `"`$MYSQL_DATABASE`" < $containerRestorePath"
  )
  Invoke-Compose @('exec', '-T', 'db', 'rm', '-f', $containerRestorePath)
  Write-Output 'Restauração concluída.'
} finally {
  Pop-Location
}
