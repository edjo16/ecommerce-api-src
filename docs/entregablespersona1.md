# Entregables: mutation testing con Stryker en `services/cartService.js`

**Fecha:** 28/11/2026
**Documento interno, no se sube a git.** Está excluido en `.gitignore`.

Entorno de la ejecución: Node.js `v22.12.0`, npm `10.9.0`, Stryker `@stryker-mutator/core` `8.7.1`, Jest `29.7`, Windows con PowerShell.

---

## 0. Guía rápida para tus capturas de pantalla

| # | Qué capturar | Dónde está / qué ejecutar | Qué debe verse |
| --- | --- | --- | --- |
| 1 | **Configuración de Stryker** | Abrir `stryker.config.json` en la raíz del proyecto (VS Code). | Líneas 17–19 (`"mutate": ["services/cartService.js"]`) y 5–10 (`reporters`). |
| 2 | **Corrida antes** (terminal) | Esta corrida ya está hecha. Para reproducirla, ver la sección 5.1. | Resumen con `56 killed`, `4 survived`, `6 no cov`, `84.85`. |
| 3 | **Reporte HTML antes** | Abrir en el navegador `reports\mutation\antes\mutation.html`. | Score `84.85 %` en el panel superior. Filtrar por `Survived` y `NoCoverage` para ver los 10 mutantes. |
| 4 | **Corrida después** (terminal) | En la raíz del proyecto ejecutar `npx.cmd stryker run`. | `54/66 tested (0 survived)` y la tabla final con `100.00`. |
| 5 | **Reporte HTML después** | Abrir en el navegador `reports\mutation\mutation.html`. | Score `100.00 %`, 66 killed, 0 survived, 0 no coverage. |
| 6 | **Pruebas nuevas, CP-23** (frontera de alta) | `tests\services\cartService.test.js`, línea **163**. | Nombre de la prueba y el `it` completo, hasta la línea 184. |
| 7 | **Pruebas nuevas, CP-24 y CP-25** (actualización) | `tests\services\cartService.test.js`, líneas **431** y **454**. | Aserciones `save` y `quantity`. |
| 8 | **Pruebas nuevas, CP-26 y CP-27** (eliminación) | `tests\services\cartService.test.js`, líneas **476** a **501**. | Bloque `describe('removeCartItem')` con sus dos pruebas. |
| 9 | **Aserción de texto de error** | `tests\routes\cart.test.js`, línea **67**. | `expect(response.body).toEqual({ error: 'Cart ID should be a number' })`. |
| 10 | **Defectos H-01 y H-02 marcados** | `tests\services\cartService.test.js`, líneas **258–259** y **278–279**. | Comentario `H-01` / `H-02` con `it.failing`. |
| 11 | **Suite de Jest en verde** | Terminal: `$env:NODE_ENV='test'; npx.cmd jest --runInBand` | `Test Suites: 5 passed` y `Tests: 38 passed`. |

Nota: los números de línea corresponden a la versión final de los archivos.

---

## 1. Configuración

### 1.1 Servicio elegido

**`services/cartService.js`**. Motivos:

- Es uno de los dos servicios asignados en el `README.md` (el otro es `productService.js`).
- El README documenta que las líneas **93–103** (`updateCartItem` y `removeCartItem`) no estaban cubiertas, y que la eliminación de ítems era trabajo futuro. Es el servicio con más margen de mejora medible.
- Tiene dos defectos documentados, H-01 y H-02, que afectan directamente a sus pruebas (sección 7).

### 1.2 Archivo `stryker.config.json`

Contenido final, sin cambios después de la corrida "antes":

```json
{
  "$schema": "./node_modules/@stryker-mutator/core/schema/stryker-schema.json",
  "_comment": "Configuración de Stryker para un único servicio: services/cartService.js.",
  "packageManager": "npm",
  "reporters": [
    "html",
    "json",
    "clear-text",
    "progress"
  ],
  "testRunner": "jest",
  "jest": {
    "enableFindRelatedTests": true
  },
  "testRunner_comment": "Take a look at https://stryker-mutator.io/docs/stryker-js/jest-runner for information about the jest plugin.",
  "coverageAnalysis": "perTest",
  "mutate": [
    "services/cartService.js"
  ]
}
```

| Campo | Valor | Para qué sirve |
| --- | --- | --- |
| `mutate` | `services/cartService.js` | Limita las mutaciones a un solo servicio. Antes eran todos los `.js` del proyecto. |
| `testRunner` | `jest` | Usa Jest como ejecutor de pruebas. |
| `jest.enableFindRelatedTests` | `true` | Ejecuta solo las pruebas relacionadas con el archivo mutado. |
| `coverageAnalysis` | `perTest` | Indica qué prueba cubre cada mutante, para ejecutar solo esas. |
| `reporters` | `html`, `json`, `clear-text`, `progress` | `html` es el reporte visual. `json` es la fuente de datos de este documento. |

Cambios respecto al archivo original: se cambió `mutate` (de todo el proyecto a un servicio), se añadió el reporter `json`, y se actualizó `_comment`. Estos cambios se hicieron **antes** de la corrida "antes", y no se tocaron después. Por eso la comparación de scores usa la misma configuración.

### 1.3 Cambio mínimo en las pruebas para poder correr Stryker

Stryker 8 aborta la corrida si alguna prueba falla en la corrida inicial (`There were failed tests in the initial test run`). En el código original, dos pruebas fallan:

| Hallazgo | Prueba | Problema |
| --- | --- | --- |
| H-01 | CP-05 (`cantidad 0`) | `addItemToCart` acepta cantidad 0, cuando debería rechazarla. |
| H-02 | CP-06 (`cantidad -1`) | `addItemToCart` acepta cantidad negativa, cuando debería rechazarla. |

Según el README, esos fallos son hallazgos, no razones para cambiar la regla. Por eso **no se modificó `cartService.js` ni la regla**. Solo se cambió la declaración de esas dos pruebas de `it(` a `it.failing(`. Con `it.failing`, Jest ejecuta la prueba, la marca como exitosa mientras el defecto exista, y falla si alguna vez se corrige el código. Así Stryker puede completar la corrida y el defecto sigue documentado.

**Consecuencia para ti:** en Jest, H-01 y H-02 ya no aparecen en rojo. Si corriges `cartService.js`, esas pruebas empezarán a fallar, y entonces debes quitar `.failing`.

### 1.4 Cómo ejecutar

```powershell
cd C:\ecommerce-api-src
npm.cmd ci
npx.cmd stryker run
```

El reporte HTML queda en `reports\mutation\mutation.html`. La ruta del README (`reports/mutation.html`) está desactualizada, porque Stryker genera en `reports/mutation/`.

---

## 2. Reportes

### 2.1 Score antes y después (misma configuración)

| Métrica | Antes | Después | Cambio |
| --- | ---: | ---: | ---: |
| Mutantes generados | 66 | 66 | 0 |
| Killed (muertos) | 56 | 66 | +10 |
| Survived (sobrevivientes) | 4 | 0 | −4 |
| No coverage (sin cobertura) | 6 | 0 | −6 |
| Timeout / errores | 0 / 0 | 0 / 0 | 0 |
| **% Mutation score (total)** | **84.85 %** | **100.00 %** | **+15.15 pp** |
| % Mutation score (solo código cubierto) | 93.33 % | 100.00 % | +6.67 pp |
| Pruebas en la corrida inicial (dry run) | 18 | 22 | +4 |
| Pruebas Jest que pasan | 34 (con H-01/H-02 como `it.failing`) | 38 | +4 |

Umbrales por defecto de Stryker: `high` 80, `low` 60. Antes, 84.85 % estaba en la zona alta. Después, 100 %.

Nota: el "antes" sí incluye H-01/H-02 como `it.failing`. Sin ese cambio no habría corrida inicial (sección 1.3).

### 2.2 Archivos de reporte

| Reporte | Ruta | Estado |
| --- | --- | --- |
| HTML antes | `reports\mutation\antes\mutation.html` | Copia del reporte de la corrida base. |
| JSON antes | `reports\mutation\antes\mutation.json` | Datos de la corrida base. |
| HTML después | `reports\mutation\mutation.html` | Reporte final, generado por Stryker. |
| JSON después | `reports\mutation\mutation.json` | Datos de la corrida final. |

Resumen de la salida de consola de la corrida base (antes):

```
Mutation testing 99% ... 63/66 tested (4 survived, 0 timed out)
File            | % Mutation score | # killed 56 | # survived 4 | # no cov 6 | # errors 0
All files       | 84.85 | 93.33 | 56 | 0 | 4 | 6 | 0
```

Resumen de la salida de consola de la corrida final (después):

```
Mutation testing 96% ... 54/66 tested (0 survived, 0 timed out)
File            | % Mutation score | # killed 66 | # survived 0 | # no cov 0 | # errors 0
All files       | 100.00 | 100.00 | 66 | 0 | 0 | 0 | 0
```

---

## 3. Tabla de sobrevivientes

Los 10 mutantes que no quedaron muertos en la corrida "antes": 4 **Survived** y 6 **NoCoverage** (Stryker los llama "undetected"). Esto cumple el mínimo de seis.

### Clases usadas

- **Oráculo débil:** la prueba ejecuta la línea, pero sus aserciones no detectan el cambio del mutante.
- **Frontera no probada:** falta el caso límite (cantidad igual al inventario).
- **No alcanzado:** ninguna prueba ejecuta ese código (`NoCoverage`).

No se encontraron mutantes **equivalentes**. Los 10 se pueden matar con pruebas, sin cambiar el código del servicio.

### Tabla

Archivo para todas las filas: `services/cartService.js`.

| # | Línea:col | Operador | Mutación | Estado (antes) | Clase | Razón | Estado (después) y prueba que lo mata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | 16:9 | EqualityOperator | `product.inventory < quantity` → `<=` | Survived | Frontera no probada | Ninguna prueba usaba cantidad igual al inventario al crear un ítem nuevo. CP-04 usa 11 contra 10, y CP-19/CP-20 pasan por la rama del ítem existente (línea 27), no por la línea 16. | Killed por **CP-23** |
| S2 | 40:23 | StringLiteral | `'Cart ID should be a number'` → `""` | Survived | Oráculo débil | La prueba de id no numérico solo verificaba el código 400, no el texto del error. | Killed por **aserción en `routes/cart.test.js`** (línea 67) |
| S3 | 89:9 | ConditionalExpression | `if (inventory < quantity)` → `if (true)` | Survived | Oráculo débil | CP-22 solo prueba el rechazo (11 contra 10). Con `if (true)` el resultado observado es el mismo, así que el mutante no cambia nada que la prueba vea. | Killed por **CP-24** (CP-25 también lo detectaría) |
| S4 | 89:9 | EqualityOperator | `inventory < quantity` → `<=` | Survived | Frontera no probada | No había prueba de actualización con cantidad igual al inventario. | Killed por **CP-24** |
| N1 | 98:39 | BlockStatement | cuerpo de `removeCartItem` → `{}` | NoCoverage | No alcanzado | El único `it` de `removeCartItem` estaba vacío y pasaba sin ejecutar nada. | Killed por **CP-26** |
| N2 | 100:9 | BooleanLiteral | `if (!cartItem)` → `if (cartItem)` | NoCoverage | No alcanzado | Ninguna prueba ejecutaba la rama de eliminación. | Killed por **CP-26** |
| N3 | 100:9 | ConditionalExpression | `if (!cartItem)` → `if (true)` | NoCoverage | No alcanzado | Igual que N2. | Killed por **CP-26** |
| N4 | 100:9 | ConditionalExpression | `if (!cartItem)` → `if (false)` | NoCoverage | No alcanzado | Igual que N2, sin el caso de ítem inexistente. | Killed por **CP-27** |
| N5 | 100:20 | BlockStatement | `{ throw new Error(...) }` → `{}` | NoCoverage | No alcanzado | Ningún test comprobaba el rechazo de un ítem inexistente. | Killed por **CP-27** |
| N6 | 101:23 | StringLiteral | `'Item not found'` → `""` | NoCoverage | No alcanzado | Ningún test verificaba el mensaje de error de eliminación. | Killed por **CP-27** |

Los números de línea son los del archivo `services/cartService.js`, que no se modificó.

---

## 4. Pruebas mejoradas

### 4.1 Pruebas nuevas

| ID | Archivo y línea | Tipo | Qué verifica | Mutantes que mata |
| --- | --- | --- | --- | --- |
| CP-23 | `tests/services/cartService.test.js`, línea 163 | Frontera (`clase limite`) | `addItemToCart` acepta un ítem nuevo con cantidad igual al inventario (10 contra 10). Verifica `CartItem.create` y `quantity`. | S1 |
| CP-24 | `tests/services/cartService.test.js`, línea 431 | Frontera (`clase limite`) | `updateCartItem` acepta cantidad igual al inventario. Verifica `quantity`, `save` y el resultado. | S3, S4 |
| CP-25 | `tests/services/cartService.test.js`, línea 454 | Válida (`clase valida`) | `updateCartItem` aplica una cantidad válida dentro del inventario (3 de 10). Verifica `quantity`, `save` y el resultado. | S3 (de respaldo) |
| CP-26 | `tests/services/cartService.test.js`, línea 477 | Válida (`clase valida`) | `removeCartItem` busca el ítem por id, llama a `destroy` una vez y resuelve sin error. | N1, N2, N3 |
| CP-27 | `tests/services/cartService.test.js`, línea 494 | Inválida (`clase invalida`) | `removeCartItem` rechaza un ítem inexistente con el mensaje `Item not found`. | N4, N5, N6 |

Tanto CP-26 como CP-27 reemplazan el `it('should remove cart item successfully')` vacío que existía en el archivo original.

### 4.2 Aserciones reforzadas

| Archivo y línea | Cambio | Mutante que mata |
| --- | --- | --- |
| `tests/routes/cart.test.js`, línea 67 | Se añadió `expect(response.body).toEqual({ error: 'Cart ID should be a number' })` a la prueba existente "should return 400 when cart id wrong format". Antes solo verificaba el código 400. | S2 |

### 4.3 Marcado de hallazgos H-01 y H-02

| Archivo y línea | Cambio |
| --- | --- |
| `tests/services/cartService.test.js`, líneas 258–259 (CP-05) | `it(` → `it.failing(`, con comentario `H-01`. |
| `tests/services/cartService.test.js`, líneas 278–279 (CP-06) | `it(` → `it.failing(`, con comentario `H-02`. |

Las aserciones de esas dos pruebas no cambiaron. Ver sección 1.3.

### 4.4 Resultado de la suite

```
Test Suites: 5 passed, 5 total
Tests:       38 passed, 38 total
```

---

## 5. Pasos para reproducir

```powershell
cd C:\ecommerce-api-src
npm.cmd ci
$env:NODE_ENV = 'test'
npx.cmd jest --runInBand
npx.cmd stryker run
```

Notas:

- `NODE_ENV=test` hace que Sequelize use SQLite en memoria (`models/index.js`). Así no se toca `db.sqlite`.
- `npx stryker run` genera el reporte en `reports\mutation\`.

### 5.1 Regenerar la corrida "antes"

La corrida base usa la configuración actual y las pruebas originales, con `it.failing` en CP-05 y CP-06. Para reproducirla, hazlo en una **copia** del proyecto, porque el paso 1 descarta las pruebas nuevas:

1. Restaurar los dos archivos de prueba a su versión de git: `git restore tests/services/cartService.test.js tests/routes/cart.test.js`.
2. En `tests/services/cartService.test.js`, cambiar `it(` por `it.failing(` en CP-05 y CP-06.
3. Ejecutar `npx.cmd stryker run`. Debe dar 56 killed, 4 survived, 6 no coverage, 84.85 %.

Sin el paso 2, Stryker aborta la corrida.

---

## 6. Limitaciones

- **H-01 y H-02 siguen vigentes en el código.** Solo se documentan con `it.failing`. Si alguien corrige `cartService.js`, debe quitar `.failing` en CP-05 y CP-06.
- **El 100 % es un score de mutación, no una garantía de corrección.** Solo mide los mutantes que Stryker genera para `cartService.js`.
- **`killedBy` en el JSON muestra la primera prueba que mató el mutante.** Stryker deja de ejecutar pruebas después de la primera que lo mata. Por eso CP-25 también mata S3, pero no aparece en esa columna.
- **Solo se configuró `cartService.js`.** `productService.js` no fue incluido, porque la asignación pide un único servicio.
- **El reporte anterior de todo el proyecto se sobrescribió.** Estaba versionado en git (`reports/mutation/mutation.html`) y sigue disponible en el historial (commit `3d25a07`).
- **Las pruebas tienen caracteres mal codificados** (`actualizaci�n`, `m�ltiples`, `l�mite`). Son preexistentes. No se cambiaron, para no alterar bytes ajenos al trabajo.

---

## 7. Archivos modificados en esta entrega

| Archivo | Cambio |
| --- | --- |
| `stryker.config.json` | `mutate` limitado a `services/cartService.js`; reporter `json` añadido. |
| `tests/services/cartService.test.js` | CP-05 y CP-06 con `it.failing`; CP-23 a CP-27 nuevas; placeholder vacío reemplazado. |
| `tests/routes/cart.test.js` | Aserción del texto de error en la prueba de id no numérico. |
| `reports/mutation/mutation.html` | Reporte final (después). Sobrescribe el reporte del proyecto completo. |
| `reports/mutation/mutation.json` | Datos de la corrida final. |
| `reports/mutation/antes/` | Copia de la corrida base (antes). |
| `.gitignore` | Se añadió `entregables.md`, para que este documento no se suba a git. |
| `entregables.md` | Este documento. |
