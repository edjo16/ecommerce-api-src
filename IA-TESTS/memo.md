# Memo: revisión crítica de pruebas generadas por IA para `CartService`

**Fecha:** 29/11/2026
**Asunto:** Comparación de la suite propia (A1), las pruebas del modelo sin editar y las pruebas del modelo revisadas, con Stryker.
**Anexos:** tabla comparativa, registro de IA y reportes de cada corrida en `entregable2/`.

## 1. Método

Preparé un prompt a partir de `services/cartService.js`, de los modelos `Cart`, `CartItem` y `Product`, y de la especificación del README (reglas de alta, consulta y textos de error). El prompt no menciona mutantes, Stryker ni las pruebas de A1. Un subagente en sesión independiente lo recibió una sola vez y escribió el archivo de pruebas, sin iteraciones.

Las corridas usan la misma configuración de Stryker (`stryker.config.json` sin cambios) y el mismo servicio. Las pruebas del modelo se guardaron sin editar, por hash SHA-256. Después revisé el archivo línea por línea, creé una versión revisada y repetí la corrida completa.

## 2. Resultados

| Corrida | Jest | Muertos | Score total |
| --- | --- | ---: | ---: |
| A1 antes | 2 casos fallan | 56 / 66 | 84.85 % |
| Suite propia (A1 después) | 38 / 38 | 66 / 66 | 100.00 % |
| Modelo tal cual | El archivo no carga | 7 / 66 | 10.61 % (no representativo) |
| Modelo revisado | 52 / 52 | 66 / 66 | 100.00 % |

El score de mutación no distingue entre la suite propia y el modelo revisado. Ambas matan todos los mutantes. La diferencia está en la calidad de las pruebas.

## 3. Hallazgos de la revisión

**Error de ejecución (R-01).** Todas las rutas de `require` y `jest.mock` usan `../../../`, y el archivo está en `tests/services/`. La suite no carga y Stryker solo mide las pruebas de rutas (7 de 66 muertos). Corregí las 7 ocurrencias. Sin ese paso, el modelo no se puede evaluar.

**Pruebas fuera de la especificación (R-02).** Tres casos de `updateCartItem` con cantidad 0, -2 y 1.5 esperan rechazo. El README solo exige entero positivo en el alta (`addItemToCart`). Retiré esos casos y lo señalo como una ambigüedad de la especificación.

**Defectos reales del código que el modelo sí detecta.** Además de H-01 (cantidad 0) y H-02 (cantidad -1) de A1, encontré dos defectos nuevos:
- **H-03:** `addItemToCart` acepta cantidad 1.5. La especificación exige entero.
- **H-04:** `getCartItems('')` acepta un id vacío, porque `isNaN('')` es `false`.

Los marqué como `it.failing`. Comprobé que fallan por la razón correcta (`resolved instead of rejected`) y no por un error técnico.

**Pruebas débiles (R-03 a R-06).** `createCart(null)` solo comprueba que el mock propaga su error, así que no prueba el servicio. Una prueba aparecía duplicada. Tres etiquetas `limite` no correspondían a un límite. Una prueba de inventario 1 solo comprobaba `toBe`.

Estas debilidades no bajan el score de mutación, porque ningún mutante depende de ellas. Por eso la mutación por sí sola no basta para evaluar pruebas generadas por IA.

## 4. Mutantes concretos

Los mutantes se citan por número de Stryker, línea y operador.

- **Mutante 10** (`services/cartService.js:16`, `<` → `<=`). A1 lo mata con CP-23. El modelo lo mata con "acepta una cantidad igual al inventario disponible". Ambos tests verifican el caso límite.
- **Mutante 31** (línea 40, mensaje `'Cart ID should be a number'` → `""`). Es el caso más claro de oráculo débil. En la corrida tal cual sobrevive. A1 lo mata con una aserción de texto en `routes/cart.test.js`. El modelo lo mata en su propia suite, con la aserción de mensaje exacto en `getCartItems`.
- **Mutante 54** (línea 89, `if (inventario < cantidad)` → `if (true)`). A1 lo mata con CP-24. El modelo lo mata con "actualiza la cantidad dentro del inventario". Es el mismo punto de la especificación, pero con un test que acepta una cantidad válida, no solo una rechazada.
- **Mutante 56** (línea 89, `<` → `<=`). Lo matan CP-24 y "acepta una cantidad igual al inventario" (`updateCartItem`).
- **Mutantes 60, 63 y 65** (`removeCartItem`). A1 los mata con CP-26 y CP-27. El modelo los mata con "elimina un ítem existente" y "rechaza un ítem inexistente con el mensaje exacto". Son el área que A1 dejó como trabajo futuro.

## 5. Conclusiones

1. Un modelo puede producir una suite que mata los 66 mutantes y, aun así, contener casos que contradicen la especificación. La revisión humana es necesaria.
2. El modelo encontró dos defectos que A1 no documentaba (H-03 y H-04). Esos defectos no aparecen como mutantes, porque son comportamientos del código y no cambios que Stryker introduce.
3. El prompt funciona cuando el modelo sigue las rutas indicadas. Un error de ruta impide que la suite se ejecute. Conviene validar la suite antes de medir.

## 6. Limitaciones

- Una sola generación del modelo, sin repetir. Los resultados no son estadísticos.
- No identifiqué con certeza el modelo exacto del subagente. Se usó el modelo por defecto de la sesión.
- A1 no se revisó con la misma lista de criterios.
- `killedBy` de Stryker registra la primera prueba que mata cada mutante. Otras pruebas también lo matan, pero no aparecen.
- Pregunta para el docente: ¿el texto `Item not found` debe considerarse parte de la especificación? Ni el README ni el prompt lo definen.
