$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Leer([string]$ruta) {
    [System.IO.File]::ReadAllText((Join-Path $root $ruta), $utf8).TrimEnd("`r", "`n")
}

$readme = [System.IO.File]::ReadAllLines((Join-Path $root 'README.md'), $utf8)
function Rango([int]$desde, [int]$hasta) {
    ($readme[($desde - 1)..($hasta - 1)]) -join "`n"
}

$reglas = @(
    (Rango 87 105),
    '',
    (Rango 154 156),
    '',
    (Rango 158 161),
    (Rango 164 166)
) -join "`n"

$plantilla = Leer 'entregable2\prompt\plantilla-prompt.md'
$prompt = $plantilla.Replace('{{CARTSERVICE}}', (Leer 'services\cartService.js')).Replace('{{CART}}', (Leer 'models\cart.js')).Replace('{{CARTITEM}}', (Leer 'models\cartItem.js')).Replace('{{PRODUCT}}', (Leer 'models\product.js')).Replace('{{REGLAS}}', $reglas)

$salida = Join-Path $root 'entregable2\prompt\prompt-modelo-cartService.md'
[System.IO.File]::WriteAllText($salida, $prompt + "`n", $utf8)
Write-Output "Prompt escrito en $salida ($((Get-Item $salida).Length) bytes)"
