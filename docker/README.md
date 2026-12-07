# Docker

## Requisitos

- Docker Engine/Desktop com Docker Compose v2.

## Iniciar localmente

Na raiz do repositório, copie o exemplo e substitua as credenciais:

```powershell
Copy-Item docker\.env.example docker\.env
```

Edite `docker/.env`, defina senhas fortes e um `JWT_SECRET` aleatório e inicie
os serviços:

```powershell
docker compose --env-file docker/.env -f docker/compose.yaml up --build -d
```

A aplicação fica disponível em <http://localhost:8080>. Para acompanhar os
serviços:

```powershell
docker compose --env-file docker/.env -f docker/compose.yaml logs -f
```

O MySQL usa um volume persistente. `down` preserva os dados; `down -v` os
apaga:

```powershell
docker compose --env-file docker/.env -f docker/compose.yaml down
```

## Backup e restauração

Crie um backup do banco:

```powershell
powershell -ExecutionPolicy Bypass -File docker\scripts\backup-database.ps1
```

Por padrão, os backups são salvos em `docker/backups/`. A restauração
substitui tabelas existentes e exige confirmação:

```powershell
powershell -ExecutionPolicy Bypass -File docker\scripts\restore-database.ps1 `
  -BackupPath .\docker\backups\burgerflow-AAAAMMDD-HHMMSS.sql -ConfirmOverwrite
```

Ensaie a restauração em ambiente não produtivo antes de atualizações do banco.

## Produção

O Compose é uma base para execução local/servidor próprio. Antes de expor a
aplicação à internet, configure segredos exclusivos, `CORS_ORIGINS` com o
domínio HTTPS real e TLS em um proxy reverso. Não versione `docker/.env` nem
arquivos de backup.
