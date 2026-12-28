$ErrorActionPreference='Stop'
$appDir=$PSScriptRoot
$cacheDir=[IO.Path]::GetFullPath((Join-Path $appDir '../../work/mapa-cache'))
[IO.Directory]::CreateDirectory($cacheDir) | Out-Null
$mapUrl='http://127.0.0.1:8765'
$running=$false
try { $health=Invoke-RestMethod -Uri ($mapUrl+'/api/health') -TimeoutSec 2; $running=($health.ok -eq $true -and $health.app -eq 'euskadi-observa') } catch {}
if (-not $running) {
 $nodeCommand=Get-Command node.exe -ErrorAction SilentlyContinue
 $nodePath=if ($nodeCommand) {$nodeCommand.Source} else {'C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe'}
 if (-not (Test-Path -LiteralPath $nodePath)) {throw 'No se encontró Node.js. Este prototipo requiere Node.js 24 o posterior.'}
 $serverPath=Join-Path $appDir 'server.cjs'
 $process=Start-Process -FilePath $nodePath -ArgumentList @('--use-system-ca',('"'+$serverPath+'"')) -WorkingDirectory $appDir -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $cacheDir 'server.log') -RedirectStandardError (Join-Path $cacheDir 'server-error.log')
 $process.Id | Set-Content -LiteralPath (Join-Path $cacheDir 'server.pid')
 $ready=$false
 for ($attempt=0;$attempt -lt 20;$attempt++) {try {$health=Invoke-RestMethod -Uri ($mapUrl+'/api/health') -TimeoutSec 1;if($health.ok){$ready=$true;break}}catch{};Start-Sleep -Milliseconds 250}
 if(-not $ready){throw ('No se pudo iniciar el mapa. Revisa '+(Join-Path $cacheDir 'server-error.log'))}
}
Start-Process $mapUrl
Write-Output ('Mapa abierto en '+$mapUrl)
