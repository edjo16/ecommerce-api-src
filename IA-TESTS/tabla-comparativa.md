# Tabla comparativa: suite propia, modelo tal cual y modelo revisado

Servicio: `services/cartService.js`. Configuración de Stryker idéntica en todas las corridas (`stryker.config.json` sin cambios). Mismos 66 mutantes generados en todas las corridas, porque el código bajo prueba no cambió.

Fecha de medición: 29/11/2026. Reportes completos en `entregable2/reportes/<corrida>/`.

## 1. Resultados de ejecución

| Corrida | Carpeta de reportes | Jest (conjunto completo) | Stryker: muertos / total | Vivos (sobrevivientes + sin cobertura) | Score total | Score sobre código cubierto |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| A1 antes (suite original) | `A1-antes/` | 34 casos: 2 fallan | 56 / 66 | 10 (4 + 6) | 84.85 % | 93.33 % |
| **Suite propia** (A1 después) | `suite-propia/` | 38 / 38 pasan | 66 / 66 | 0 | **100.00 %** | 100.00 % |
| **Modelo tal cual** (sin editar) | `modelo-original/` | Suite del servicio **no carga** (`Cannot find module`); 21 pasan en el resto | 7 / 66 | 59 (2 + 57) | 10.61 % (**no representativo**) | 77.78 % |
| Modelo con ruta corregida y `it.failing` (diagnóstica) | `modelo-original-marcada/` | 57 / 57 pasan | 66 / 66 | 0 | 100.00 % | 100.00 % |
| **Modelo revisado** | `modelo-revisada/` | 52 / 52 pasan | 66 / 66 | 0 | **100.00 %** | 100.00 % |

Lectura: el score de mutación no distingue entre la suite propia y el modelo revisado; los dos matan los 66 mutantes. La diferencia está en la calidad de las pruebas (sección 2). Los números de "modelo tal cual" deben leerse con cuidado: el archivo de pruebas no se ejecuta, así que Stryker solo corrió las pruebas de rutas (5 casos).

## 2. Calidad de las pruebas del servicio

| Criterio | A1 después (suite propia) | Modelo tal cual | Modelo diagnóstica | Modelo revisado |
| --- | ---: | ---: | ---: | ---: |
| Casos de prueba del servicio (según Stryker) | 17 | 0 (no carga) | 36 | 31 |
| Casos marcados `it.failing` | 2 | — | 8 | 4 |
| Defectos del código documentados (distintos) | 2 (H-01, H-02) | — | 4 (H-01 a H-04) | 4 (H-01 a H-04) |
| Expectativas fuera de la especificación | no identificadas | — | 4 (3 en `updateCartItem` y `createCart(null)`) | 0 |
| Pruebas redundantes | no identificadas | — | 1 (cantidad 0 duplicada) | 0 |
| Etiquetas de clase incorrectas | no revisado | — | 3 | 0 |
| Aserciones débiles o tautológicas | no revisado | — | 2 | 0 |
| Error de ejecución | no | **sí: ruta `../../../` en 7 lugares** | no | no |
| Aislamiento de mocks | `clearAllMocks` | `resetAllMocks` | `resetAllMocks` | `resetAllMocks` |

Notas:

- "H-01" a "H-04" son los hallazgos de la sección 3. H-01 y H-02 vienen del README (A1). H-03 y H-04 son nuevos y salen de esta revisión.
- A1 no se revisó con la misma lista de criterios. Sus filas quedan como "no revisado" o "no identificadas" y no deben leerse como ausencia de problemas.

## 3. Hallazgos de la revisión del modelo

| ID | Tipo | Prueba del modelo | Estado en la versión revisada |
| --- | --- | --- | --- |
| R-01 | Error de ejecución | Requires y `jest.mock` con `../../../` | Corregido (7 ocurrencias) |
| H-01 | Defecto del código | `addItemToCart` con cantidad 0 | Marcado `it.failing` |
| H-02 | Defecto del código | `addItemToCart` con cantidad -1 | Marcado `it.failing` |
| H-03 | Defecto del código (nuevo) | `addItemToCart` con cantidad 1.5 | Marcado `it.failing` |
| H-04 | Defecto del código (nuevo) | `getCartItems('')` no rechaza el id vacío | Marcado `it.failing` |
| R-02 | Fuera de especificación | `updateCartItem` con cantidad 0, -2 y 1.5 | Retirado. La especificación solo exige entero positivo para el alta (`addItemToCart`). |
| R-03 | Tautológica | `createCart(null)` solo comprueba que el mock propaga su error | Retirada |
| R-04 | Redundante | Cantidad 0 en `addItemToCart` repetida | Retirada |
| R-05 | Etiqueta incorrecta | "userId mínimo", "id mínimo 1" y "id numérico en cadena" marcadas como `limite` | Renombradas a `valida` |
| R-06 | Aserción débil | `addItemToCart` con inventario 1 solo comprueba `toBe` | Añadida comprobación de `CartItem.create` |
| R-07 | Ambigüedad | Mensaje `Item not found` no aparece en la especificación | Sin cambio. Se anota como pregunta para el docente; A1 usa el mismo texto. |

## 4. Mutantes de referencia

Mutante = `services/cartService.js`, línea:columna, operador. "Primer matador" es la primera prueba que Stryker registra como matadora (Stryker deja de buscar al primer fallo).

| Mutante | Línea:col | Operador | Antes (A1) | Suite propia: primer matador | Modelo revisado: primer matador |
| --- | --- | --- | --- | --- | --- |
| 10 | 16:9 | `<` → `<=` | Vivo | CP-23 (`addItemToCart` cantidad igual al inventario) | `addItemToCart` acepta una cantidad igual al inventario disponible |
| 31 | 40:23 | Texto `'Cart ID should be a number'` → `""` | Vivo | Aserción de texto en `routes/cart.test.js` | `getCartItems` rechaza un id no numérico con el mensaje exacto |
| 33 | 44:9 | `if (!cart)` → `true` | Muerto por CP-09 | CP-09 | `getCartItems` calcula subtotal, impuesto y total |
| 54 | 89:9 | `if (inventario < cantidad)` → `true` | Vivo | CP-24 | `updateCartItem` actualiza dentro del inventario |
| 56 | 89:9 | `<` → `<=` | Vivo | CP-24 | `updateCartItem` acepta cantidad igual al inventario |
| 60 | 98:39 | Cuerpo de `removeCartItem` → `{}` | Vivo | CP-26 | `removeCartItem` elimina un ítem existente |
| 63 | 100:9 | `if (!cartItem)` → `false` | Vivo | CP-27 | `removeCartItem` rechaza un ítem inexistente |
| 65 | 101:23 | `'Item not found'` → `""` | Vivo | CP-27 | `removeCartItem` rechaza un ítem inexistente |

En la corrida "tal cual" (solo rutas), los mutantes 31 y 33 siguen vivos. El 31 lo mata la aserción de texto de A1, que el modelo no tiene.

## 5. Archivos de referencia

| Artefacto | Ruta |
| --- | --- |
| Prompt | `entregable2/prompt/prompt-modelo-cartService.md` |
| Pruebas originales (sin editar) | `entregable2/pruebas/modelo-original/cartService.test.js.txt` |
| Variante diagnóstica | `entregable2/pruebas/modelo-original-marcada/cartService.test.js.txt` |
| Pruebas revisadas | `entregable2/pruebas/modelo-revisada/cartService.test.js.txt` |
| Suite propia (A1 final) | `entregable2/pruebas/suite-propia/cartService.test.js.txt` y `cart.test.js.txt` |
| Resumen de datos | `entregable2/reportes/resumen-corridas.json` |
