$ErrorActionPreference='Stop'
$cacheDir=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../work/mapa-cache'))
$pidFile=Join-Path $cacheDir 'server.pid'
if(-not(Test-Path -LiteralPath $pidFile)){Write-Output 'No hay un proceso registrado para este prototipo.';exit}
$mapProcessId=[int](Get-Content -LiteralPath $pidFile -Raw)
$mapProcess=Get-CimInstance Win32_Process -Filter ('ProcessId='+$mapProcessId) -ErrorAction SilentlyContinue
$serverPath=Join-Path $PSScriptRoot 'server.cjs'
if($mapProcess -and $mapProcess.CommandLine.Contains($serverPath)){Stop-Process -Id $mapProcessId;Write-Output 'Servidor del mapa detenido.'}else{Write-Output 'El proceso registrado ya no corresponde a este mapa.'}
