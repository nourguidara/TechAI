$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
python -m venv .venv
if ($LASTEXITCODE -ne 0) { throw 'Virtual environment creation failed' }
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'Dependency installation failed' }
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
& .\.venv\Scripts\python.exe -c "from backend.database import init_db; init_db()"
if ($LASTEXITCODE -ne 0) { throw 'Database initialization failed' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'Install Node.js 22.12+ with npm, then run this script again.' }
& npm --prefix frontend ci
if ($LASTEXITCODE -ne 0) { throw 'Frontend dependency installation failed' }
Write-Host 'Python and React setup complete.'
Write-Host 'Install/start Ollama, then run: ollama pull qwen2.5:3b'
Write-Host 'Launch: .\.venv\Scripts\python.exe scripts/run.py'
Write-Host 'Open http://127.0.0.1:5173 and select Use an authenticator app instead.'
