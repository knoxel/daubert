$ErrorActionPreference = "Stop"
$env:NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000"
Set-Location $PSScriptRoot
& "C:\Program Files\nodejs\node.exe" "$PSScriptRoot\node_modules\next\dist\bin\next" dev --hostname 127.0.0.1 --port 3001 *> "$PSScriptRoot\next-3001.log"
