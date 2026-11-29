param(
    [Parameter(Mandatory)]
    [ValidateSet('suite-propia', 'modelo-original', 'modelo-original-marcada', 'modelo-revisada')]
    [string]$Corrida
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$e2 = Join-Path $root 'entregable2'
$svcDst = Join-Path $root 'tests\services\cartService.test.js'
$rtDst = Join-Path $root 'tests\routes\cart.test.js'
$propiaSvc = Join-Path $e2 'pruebas\suite-propia\cartService.test.js.txt'
$propiaRt = Join-Path $e2 'pruebas\suite-propia\cart.test.js.txt'
$svcSrc = Join-Path $e2 "pruebas\$Corrida\cartService.test.js.txt"
$rtSrc = if ($Corrida -eq 'suite-propia') { $propiaRt } else { Join-Path $e2 'pruebas\base-routes\cart.test.js.txt' }
$salida = Join-Path $e2 "reportes\$Corrida"

function Hash([string]$ruta) { (Get-FileHash -Algorithm SHA256 $ruta).Hash }

if ((Hash $svcDst) -ne (Hash $propiaSvc) -or (Hash $rtDst) -ne (Hash $propiaRt)) {
    throw 'tests/ no coincide con la suite propia de A1. Revisa antes de continuar.'
}

New-Item -ItemType Directory -Force -Path $salida | Out-Null
$env:NODE_ENV = 'test'
$sandboxes = Join-Path $root '.stryker-tmp'
if (Test-Path $sandboxes) { Remove-Item -Recurse -Force $sandboxes }

try {
    Copy-Item $svcSrc $svcDst -Force
    Copy-Item $rtSrc $rtDst -Force

    cmd /c "npx.cmd jest --runInBand > `"$salida\jest.txt`" 2>&1"
    $jestExit = $LASTEXITCODE

    cmd /c "npx.cmd stryker run > `"$salida\stryker.txt`" 2>&1"
    $strykerExit = $LASTEXITCODE

    foreach ($f in 'mutation.html', 'mutation.json') {
        $origen = Join-Path $root "reports\mutation\$f"
        if (Test-Path $origen) { Copy-Item $origen $salida -Force }
    }
}
finally {
    Copy-Item $propiaSvc $svcDst -Force
    Copy-Item $propiaRt $rtDst -Force
    if (Test-Path $sandboxes) { Remove-Item -Recurse -Force $sandboxes }
}

if ((Hash $svcDst) -ne (Hash $propiaSvc) -or (Hash $rtDst) -ne (Hash $propiaRt)) {
    throw 'La restauración de la suite propia no coincide con el respaldo.'
}

Write-Output "Corrida: $Corrida"
Write-Output "jest exit=$jestExit stryker exit=$strykerExit"
Select-String -Path (Join-Path $salida 'jest.txt') -Pattern '^Tests:|^Test Suites:' | ForEach-Object { $_.Line }
Select-String -Path (Join-Path $salida 'stryker.txt') -Pattern 'All files\s*\|' | ForEach-Object { $_.Line }
Select-String -Path (Join-Path $salida 'stryker.txt') -Pattern 'Initial test run|failed tests' | ForEach-Object { $_.Line }
