param(
  [string]$OutputPath
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$environmentFile = Join-Path $PSScriptRoot '..\.env'
$environmentFile = [System.IO.Path]::GetFullPath($environmentFile)
$composeFile = Join-Path $PSScriptRoot '..\compose.yaml'
$composeFile = [System.IO.Path]::GetFullPath($composeFile)

if (-not (Test-Path $environmentFile)) {
  throw 'Crie docker\.env a partir de docker\.env.example antes de executar o backup.'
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
  $timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $backupDirectory = Join-Path $repositoryRoot 'docker\backups'
    New-Item -ItemType Directory -Force -Path $backupDirectory | Out-Null
    $OutputPath = Join-Path $backupDirectory "burgerflow-$timestamp.sql"
  } else {
    $OutputPath = [System.IO.Path]::GetFullPath($OutputPath)
    $backupDirectory = Split-Path -Parent $OutputPath
    New-Item -ItemType Directory -Force -Path $backupDirectory | Out-Null
  }

  if (Test-Path $OutputPath) {
    throw "O arquivo de backup já existe: $OutputPath"
  }

  $backupId = [guid]::NewGuid().ToString('N')
  $containerBackupPath = "/tmp/burgerflow-backup-$backupId.sql"
  Invoke-Compose @(
    'exec',
    '-T',
    'db',
    'sh',
    '-c',
    "MYSQL_PWD=`"`$MYSQL_PASSWORD`" mysqldump --single-transaction --routines --triggers --add-drop-table -u `"`$MYSQL_USER`" `"`$MYSQL_DATABASE`" > $containerBackupPath"
  )
  Invoke-Compose @('cp', "db:$containerBackupPath", $OutputPath)

  if (-not (Test-Path $OutputPath) -or (Get-Item $OutputPath).Length -eq 0) {
    throw 'O backup não foi criado corretamente ou está vazio.'
  }

  Invoke-Compose @('exec', '-T', 'db', 'rm', '-f', $containerBackupPath)
  Write-Output "Backup criado em: $OutputPath"
} finally {
  Pop-Location
}
