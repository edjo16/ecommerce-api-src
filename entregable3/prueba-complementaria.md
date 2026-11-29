# Prueba complementaria: propiedades de `priceCheckout`

**Archivo:** `tests/services/pricing.property.test.js` (commit `1a8ecc4`).
**Objeto bajo prueba:** `services/pricing.js`, función `priceCheckout(items, coupon)`. Es pura: no usa base de datos.
**Corrida:** `entregable3/fuzz-corrida.txt` (4 pruebas: 2 normales, 2 `test.failing`).
**Suite completa:** `entregable3/tests-commit-final.txt` (7 suites, 44 pruebas, todas pasan).

## 1. Generador

Generador pseudoaleatorio **mulberry32** con semilla fija. Cada corrida produce exactamente las mismas entradas, así que los resultados son reproducibles.

Hay dos generadores, a propósito:

| Generador | Semilla | Forma de la entrada | Para qué |
| --- | ---: | --- | --- |
| G1 amplio | 20261129 | 1 a 6 líneas; cantidad 1 a 20; precio 0.00 a 300.00; tasa de impuesto aleatoria o de una lista (0, 0.05, 0.07, 0.10, 0.19, 0.21); cupón percent, fixed o ninguno | Cobertura general de invariantes |
| G2 montos pequeños | 20261130 | 2 a 4 líneas; cantidad 1; precio 0.01 a 0.08; tasa de la lista; cupón fijo | Dirigido a la asignación de descuento por línea |

**Por qué dos.** En 5 000 entradas del generador amplio no apareció ninguna violación de la regla de descuento por línea. Con montos de pocos centavos, la violación aparece. Un generador amplio habría dado una falsa sensación de cumplimiento.

## 2. Oráculo

El oráculo recalcula cada propiedad a partir de la especificación del README (sección "Cobro"). No reutiliza el código de `pricing.js`, aunque algunas fórmulas son las mismas por ser la definición de la regla.

| Propiedad | Qué verifica | Origen en la especificación |
| --- | --- | --- |
| P1 Conservación | Subtotal, descuento e impuesto del pedido son la suma de sus líneas | Paso 2, 4 y 5 |
| P2 Base, envío y total | Base = subtotal − descuento; envío 0 si base ≥ 50, si no 5; total = base + impuesto + envío | Paso 6 y 7 |
| P3 Impuesto por línea | Impuesto de línea = redondeo de (subtotal − descuento) × tasa | Paso 5 |
| P4 Cupón | Descuento percent = redondeo(subtotal × valor); fixed = redondeo(valor en centavos) | Paso 3 y reglas de cupón |
| P5 Rango por línea (H-05) | Cada descuento de línea está entre 0 y el subtotal de esa línea | Paso 4: "Cada descuento de línea queda entre 0 y el subtotal de esa línea" |

Las propiedades P1 a P4 son las que se cumplen. P5 es la que se incumple.

## 3. Número de entradas y casos

| Caso | Entradas | Oráculos | Resultado |
| --- | ---: | --- | --- |
| Conservación y cálculo amplio (G1) | 2 000 | P1–P4 | 0 violaciones. Prueba normal, pasa. |
| Conservación y cálculo de montos pequeños (G2) | 2 000 | P1–P4 | 0 violaciones. Prueba normal, pasa. |
| H-05 dirigido (las mismas 2 000 entradas de G2) | 2 000 | P5 | **1 violación.** `test.failing`: pasa porque el defecto existe. |
| H-05 caso concreto | 1 | P5 | Falla como se espera. `test.failing`: pasa. |
| **Total de entradas únicas** | **4 001** | | El grupo H-05 reutiliza las 2 000 de G2, así que se evalúan 6 001 veces en total. |

Exploración previa, fuera del repositorio: 5 000 entradas amplias sin violaciones; búsqueda exhaustiva de 74 062 casos pequeños con 103 violaciones de P5.

## 4. Insumo concreto y resultado

**Insumo.** Entrada hallada por el generador G2 durante la corrida registrada:

```json
{
  "items": [
    {"productId": 1, "quantity": 1, "unitPrice": 0.07, "taxRate": 0.05},
    {"productId": 2, "quantity": 1, "unitPrice": 0.07, "taxRate": 0.21},
    {"productId": 3, "quantity": 1, "unitPrice": 0.08, "taxRate": 0.19},
    {"productId": 4, "quantity": 1, "unitPrice": 0.04, "taxRate": 0.05}
  ],
  "coupon": {"type": "fixed", "value": 0.24}
}
```

**Resultado observado.** Subtotal 26 centavos; descuento 24 centavos. Descuentos por línea `[6, 6, 7, 5]`; subtotales `[7, 7, 8, 4]`. La cuarta línea tiene un descuento de 5 sobre un subtotal de 4. Mensaje del oráculo: `descuento de línea 5 fuera de [0, 4]`.

**Caso concreto mínimo.** Líneas de 0.02, 0.02, 0.02 y 0.01, cupón fijo de 0.05, tasa 0. Descuentos `[1, 1, 1, 2]` sobre subtotales `[2, 2, 2, 1]`.

## 5. Estado y lectura

- P1 a P4 se cumplen en las 4 000 entradas de los grupos normales.
- P5 (H-05) se incumple. La prueba queda marcada `test.failing` para documentar el defecto sin cambiar la regla ni el código, igual que H-01 y H-02 de A1.
- Si se corrige `services/pricing.js`, las dos pruebas `test.failing` empezarán a fallar. Entonces hay que quitar `.failing`.
- Consola: la prueba imprime `[fuzz H-05] entradas=2000 hallazgos=1 ...` con la entrada concreta, para trazabilidad.

## 6. Límites

- El generador muestrea; no demuestra ausencia de defectos. Con la semilla fija, cada corrida es reproducible pero solo cubre esas 2 000 entradas por grupo.
- No hay reducción de contraejemplos (shrinking). El insumo se reporta tal como lo produjo el generador.
- Las fórmulas de P3 y P4 repiten la especificación. Si la especificación cambia, el oráculo también debe cambiar.
- La prueba no cubre `checkoutService.js` (base de datos, transacciones, inventario).
