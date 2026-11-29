# Registro de uso de IA: pruebas de `services/cartService.js`

**Fecha:** 29/11/2026
**Propósito:** dejar constancia de qué herramienta generó qué, con qué instrucciones, qué se ejecutó y qué cambió la revisión.

## 1. Herramientas y agentes

| Rol | Herramienta / agente | Identificador | Qué hizo |
| --- | --- | --- | --- |
| Agente principal | OpenCode, modelo `opencode-go/claude-haiku-5-5` (Claude Haiku 5.5) | Sesión de trabajo de este entregable | Preparó el prompt, ejecutó las corridas, revisó las pruebas, creó la versión revisada y redactó la documentación. |
| Generador de pruebas (modelo tal cual) | Subagente `general` de OpenCode | `ses_dda22377effeFzN7T1z89AnScH` | Escribió el archivo de pruebas a partir del prompt. Una sola pasada, sin ejecutar nada. |

El subagente recibió una instrucción de sesión que le impedía leer otros archivos del repositorio (`README.md`, `tests/`, `reports/`, `entregable2/` salvo el prompt, `docs/` e historial de git) y ejecutar `npm`, `jest`, `stryker`, `node` o `git`. No se especificó el modelo del subagente, así que usó el valor por defecto de la sesión. Este registro no puede confirmar que sea el mismo modelo que el agente principal.

## 2. Prompt

| Artefacto | Ruta | SHA-256 |
| --- | --- | --- |
| Plantilla del prompt | `entregable2/prompt/plantilla-prompt.md` | `6DA5DEC76315F6B09B11BF4033D2E150F81EAA0EA0F104240590C02D1E777A14` |
| Prompt final (entregado al subagente) | `entregable2/prompt/prompt-modelo-cartService.md` | `1B799AF8941517E5C8EB88EA7C8F4E06B6E9AD350710BF87CC89D6B64D63FDDF` |
| Script que lo construye | `entregable2/scripts/construir-prompt.ps1` | No aplica |

**Fuentes incluidas.** `services/cartService.js` completo; `models/cart.js`, `models/cartItem.js` y `models/product.js` completos; `README.md` líneas 87–105 (alta, ítem y carrito de la URL, consulta de total), 154–156 (formato de errores) y 158–166 (tabla de errores del carrito).

**Fuentes excluidas a propósito.** Pruebas de A1, reportes de Stryker, lista de mutantes, hallazgos H-01 y H-02 del README, y cualquier mención a mutation testing.

## 3. Generación

- **Instrucción:** leer solo el prompt y escribir el archivo en `entregable2/pruebas/modelo-original/cartService.test.js`.
- **Resultado:** el subagente respondió `listo`. El archivo se conservó sin edición y se renombró a `cartService.test.js.txt` para que Jest no lo recogiera. El renombre no cambió el contenido.
- **Hash del archivo original:** `F67566AFF1D3F52F928B3E4BE704A01398111CCC98BB878E61F4D2EF1D964ED1` (15 329 bytes).

## 4. Corridas

Todas las corridas usan `entregable2/scripts/correr-corrida.ps1`. Ese script copia la suite a `tests/`, ejecuta Jest y Stryker con la misma configuración, guarda los reportes, restaura la suite propia de A1 y verifica el hash.

| Corrida | Resultado Jest | Resultado Stryker | Notas |
| --- | --- | --- | --- |
| `suite-propia` | 38 / 38 pasan | 66 / 66, 100 % | Referencia. Reproduce A1 después. |
| `modelo-original` (sin editar) | 1 suite no carga (`Cannot find module '../../../models/cart'`); 21 pasan en el resto | Mide solo rutas: 7 / 66, 10.61 % | Resultado oficial de la corrida tal cual. No es comparable. |
| `modelo-original-marcada` (diagnóstica) | 57 / 57 pasan | 66 / 66, 100 % | Solo corrige rutas y marca 8 casos con `it.failing`. |
| `modelo-revisada` | 52 / 52 pasan | 66 / 66, 100 % | Versión revisada. |

Verificación adicional: se ejecutaron las cuatro pruebas marcadas `it.failing` sin el marcado, en un archivo temporal que se eliminó después. Las cuatro fallan con `Received promise resolved instead of rejected`. Salida en `entregable2/reportes/verificacion-failing.txt`.

## 5. Revisión crítica

Revisé el archivo de la variante diagnóstica línea por línea. Los números de línea corresponden al archivo original `modelo-original/cartService.test.js.txt`. La revisión la hizo el agente principal (Claude Haiku 5.5), no una persona. Antes de entregar, un revisor humano debe confirmar cada decisión.

| ID | Línea(s) | Problema | Acción | Motivo |
| --- | --- | --- | --- | --- |
| R-01 | 1–20, 28–29 | `require` y `jest.mock` con `../../../` | Corregido a `../../` (7 ocurrencias) | La suite no carga. |
| R-02 | 378–390 | `updateCartItem` con cantidad 0, -2 y 1.5 | Retirado | La especificación exige entero positivo solo en el alta (`addItemToCart`). |
| R-03 | 57–62 | `createCart(null)` comprueba que el mock propaga su error | Retirado | No prueba el servicio; `createCart` no tiene regla en la especificación. |
| R-04 | 175–181 | Cantidad 0 en `addItemToCart`, duplicada del caso `test.each` (línea 167) | Retirado | Redundante. |
| R-05 | 47, 266, 405 | Etiquetas `limite` sin límite real | Renombradas a `valida` | La etiqueta no corresponde al caso. |
| R-06 | 120–130 | Caso de inventario 1 solo comprueba `toBe` | Añadida aserción de `CartItem.create` | Oráculo débil. |
| R-07 | 167–173 | Cantidades 0, -1 y 1.5 en `addItemToCart` | Marcado `it.failing` con comentario H-01/H-02/H-03 | Defectos reales según la especificación. |
| R-08 | 291–294 | `getCartItems('')` debe rechazar | Marcado `it.failing` con comentario H-04 | `isNaN('')` es `false`, así que el código acepta el id vacío. Defecto real. |
| R-09 | 25, 348, 418 | Mensaje `Item not found` | Sin cambio. Anotado como ambigüedad. | La especificación no define ese texto. A1 usa el mismo. |
| R-10 | 31–33 | `jest.resetAllMocks()` en `beforeEach` | Sin cambio (positivo) | Aísla cada prueba del estado de mocks anterior. |
| R-11 | 266–274 | `getCartItems('5')` comprueba que `findByPk` recibe `'5'` (línea 272) | Sin cambio en la aserción; la etiqueta se corrige como en R-05 | Fija un detalle de implementación; se conserva por ser pequeño. |

**Cambios del archivo.** Versión diagnóstica (`modelo-original-marcada`): hash `AAAF6552AD7BA775BEFDBA524AC7CB962096F5725671ECAC5EBE839409F0EFBC`. Versión revisada (`modelo-revisada`): hash `EBCFFCB9ED85E2E72E1B186E4AFC1A5F08C643B5C09DE565A65BB0D8038683F2`.

**Efecto sobre Stryker.** Ningún mutante cambió de primer matador entre la variante diagnóstica y la revisada. Todas las pruebas retiradas eran redundantes o fuera de especificación.

## 6. Incidencias del entorno

1. **Jest recogía archivos de respaldo.** Los respaldos en `entregable2/pruebas/` terminaban en `.test.js`, así que Jest los ejecutaba. Solución: renombrarlos a `*.test.js.txt`.
2. **Sandboxes de Stryker huérfanos.** Una corrida abortada dejó `.stryker-tmp/` con copias de las pruebas, que Jest también recogía. Solución: el script elimina `.stryker-tmp/` antes y después de cada corrida. Nota: un `npm test` sin ese paso podría recoger el mismo residuo.
3. **Reportes del repositorio sobrescritos.** Las corridas escribieron en `reports/mutation/`. Se restauraron desde `HEAD` con `git show`, y el contenido coincide.
4. **Historial del repositorio.** Mientras se trabajaba, apareció el commit `74b14b2 PART 1. Mutation test...` (autor Armando Nieto). Contiene los cambios de A1 y el `.gitignore` con `entregables.md`. No lo creé yo, y no lo modifiqué.
5. **Carpeta `docs/` sin rastrear.** Apareció en el árbol de trabajo. No la creé y no la toqué.
6. **Restauración de la suite propia.** Después de cada corrida, `tests/` se restauró y se comprobó con hash contra `entregable2/pruebas/suite-propia/`. Coinciden.

## 7. Límites de este registro

- Una sola generación del modelo, sin repetición.
- Modelo del subagente no confirmado (ver sección 1).
- La revisión la hizo un agente de IA. Falta la revisión de una persona.
- A1 no se revisó con la misma lista de criterios.
