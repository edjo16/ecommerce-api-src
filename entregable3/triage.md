# Triage de hallazgos: análisis estático y pruebas de propiedad

**Fecha:** 29/11/2026
**Evidencia:** `entregable3/lint/lint-rojo-commit1.txt` (commit `faf4e73`, rama `feature/analisis-estatico-triage-fuzz`).
**Línea base:** `master` (`bfc0ae1`) pasa `npm run lint` sin hallazgos.

## 1. Criterios

- **Tipo:** regla de ESLint que dispara el hallazgo.
- **Severidad:** `error` según ESLint; se reclasifica por impacto potencial en ejecución.
- **Impacto potencial:** qué pasa si el código se ejecuta alguna vez.
- **Decisión:** `corregir`, `aceptar` (sin acción) o `documentar` (requiere decisión fuera del alcance).

## 2. Hallazgos de la corrida roja (7)

Corrida: `npm run lint` en `faf4e73`. Código de salida 1, 7 errores, 0 advertencias. Las violaciones se introdujeron a propósito, en código no ejecutado.

| # | Archivo:línea | Regla | Símbolo | Tipo | Impacto potencial | Severidad (reclasificada) | Decisión | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | `routes/cart.js:4` | `no-unused-vars` | `Product` | Import sin uso | Ninguno en ejecución; ruido de mantenimiento | Baja | Corregir | Resuelto en `688b87e` |
| F2 | `routes/cart.js:85` | `no-unused-vars` | `redondearTotal` | Función muerta | Ninguno; sugiere lógica que nadie llama | Baja | Corregir | Resuelto en `688b87e` |
| F3 | `routes/cart.js:86` | `no-undef` | `escala` | Referencia indefinida | `ReferenceError` si la función se invoca | **Alta (potencial)** | Corregir | Resuelto en `688b87e` |
| F4 | `services/cartService.js:4` | `no-unused-vars` | `legacyTasa` | Constante sin uso | Ninguno; residuo de una tasa anterior | Baja | Corregir | Resuelto en `688b87e` |
| F5 | `services/cartService.js:8` | `no-unused-vars` | `reintentos` | Variable sin uso | Ninguno; implica un reintento que el código no hace | Baja | Corregir | Resuelto en `688b87e` |
| F6 | `services/cartService.js:109` | `no-unused-vars` | `calcularDescuentoLegado` | Función muerta | Ninguno; depende de F7 para funcionar | Baja | Corregir | Resuelto en `688b87e` |
| F7 | `services/cartService.js:110` | `no-undef` | `tasaDescuento` | Referencia indefinida | `ReferenceError` si F6 se invoca | **Alta (potencial)** | Corregir | Resuelto en `688b87e` |

**Patrón.** Los cinco `no-unused-vars` son código muerto. Los dos `no-undef` son el riesgo real: si alguien llamara a esas funciones, el proceso fallaría en tiempo de ejecución sin que ninguna prueba existente lo detectara. Por eso la regla `no-undef` se clasifica con severidad alta aunque hoy no se ejecute.

**Corrección.** Commit `688b87e` restaura `services/cartService.js` y `routes/cart.js` a su versión de `master`. La salida final de lint está en `entregable3/lint/lint-limpio-commit-final.txt`: sin mensajes, código de salida 0.

## 3. Hallazgo de la prueba de propiedad (1)

| # | Origen | Regla o invariante | Descripción | Tipo | Impacto | Severidad | Decisión | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| H-05 | Fuzz de `priceCheckout` (generador G2, semilla 20261130) | Especificación, paso 4 del cobro: cada descuento de línea queda entre 0 y el subtotal de esa línea | El reparto proporcional redondeado deja a la última línea con un descuento mayor que su subtotal | Defecto de lógica | Ver sección 4 | Media | **Documentar**. No se cambia la regla ni el código en esta entrega. | `test.failing` en `tests/services/pricing.property.test.js` |

### Cómo se detectó

- Muestreo amplio (5 000 entradas con precios de 0 a 300): **0 hallazgos**. El defecto no aparece con montos grandes.
- Muestreo dirigido (2 000 entradas, precios de 1 a 8 centavos): **1 hallazgo**.
- Búsqueda exhaustiva exploratoria (líneas de 1 a 12 centavos en 1–3 líneas y de 1 a 7 en 4 líneas): **103 de 74 062** casos válidos (≈0.14 %). Script temporal fuera del repositorio.

### Insumo concreto

Líneas de 0.07, 0.07, 0.08 y 0.04 con cupón fijo de 0.24. Subtotal 26 centavos, descuento 24. Reparto obtenido: `[6, 6, 7, 5]`. La última línea tiene subtotal 4 y descuento 5.

### Impacto (medido)

- Con tasa de impuesto 0.05 en todas las líneas: el impuesto de la línea afectada se redondea a 0 y el impuesto del pedido es 0 centavos. El total es 502 centavos.
- Con tasa 1.0: el impuesto de la línea afectada es **−1 centavo**; el impuesto del pedido es 2 centavos y el total es 504 centavos. Tasas de 100 % no son realistas, así que el impacto práctico es menor. No comparé contra un valor de referencia correcto, porque la especificación no define el reparto en este caso.
- La base de la línea afectada queda negativa (−1 centavo). Eso viola la especificación aunque el efecto monetario sea pequeño.

**Por qué se documenta y no se corrige.** Corregirlo exige decidir cómo repartir el descuento cuando el redondeo empuja a la última línea por encima de su subtotal. Esa decisión cambia la regla de negocio, y el README indica que una prueba que incumple la regla es un hallazgo, no motivo para cambiarla.

## 4. Resumen de decisiones

| Categoría | Cantidad | Decisión |
| --- | ---: | --- |
| Corregidos (lint) | 7 | Corregir (commit `688b87e`) |
| Defectos de especificación | 1 (H-05) | Documentar con `test.failing` |
| Falsos positivos | 0 | — |
| Pendientes de decisión | 1 (H-05) | Revisión del docente o del equipo |
