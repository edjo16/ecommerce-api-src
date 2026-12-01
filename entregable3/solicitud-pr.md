# Solicitud de fusión (borrador, SIN FUSIONAR)

**Estado:** la solicitud **no está abierta**. El push a `origin` respondió `403 Permission to edjo16/ecommerce-api-src.git denied to johnyavila`. La rama existe en local y está lista. Ver la sección 3 para abrirla.

**Título:** `Análisis estático y pruebas de propiedad: corrida roja de lint y fuzz de priceCheckout (NO FUSIONAR)`

**Base:** `master` (`bfc0ae1`)
**Compare:** `feature/analisis-estatico-triage-fuzz` (`1a8ecc4`)
**Tipo:** borrador (draft). Mantener sin fusionar hasta revisión humana.

---

## Resumen

Esta solicitud tiene dos propósitos:

1. **Demostrar el lint en rojo.** El commit `faf4e73` introduce 7 violaciones de dos reglas de ESLint (`no-unused-vars` ×5 y `no-undef` ×2). El commit `688b87e` las retira. `npm run lint` pasa en el commit final.
2. **Agregar una prueba de propiedad.** `tests/services/pricing.property.test.js` verifica invariantes de `priceCheckout` con generadores deterministas y encuentra un defecto de especificación (H-05).

## Commits

| Commit | Mensaje | Estado de lint |
| --- | --- | --- |
| `faf4e73` | `test(lint): introducir violaciones deliberadas para corrida en rojo` | Rojo: 7 errores, código 1 |
| `688b87e` | `fix(lint): retirar violaciones deliberadas` | Verde |
| `1a8ecc4` | `PART 3. Análisis estático, triage y fuzz` | Verde (commit final) |

## Evidencia

- `entregable3/lint/lint-rojo-commit1.txt`: salida de lint en `faf4e73`.
- `entregable3/lint/lint-limpio-commit-final.txt`: salida de lint en `1a8ecc4`. Sin mensajes, código 0.
- `entregable3/fuzz-corrida.txt`: corrida de la prueba de propiedad.
- `entregable3/tests-commit-final.txt`: `npm test`, 7 suites y 44 pruebas, código 0.

## Hallazgos

- **Lint (7):** triage en `entregable3/triage.md`. Dos son `no-undef` (`escala`, `tasaDescuento`): riesgo de `ReferenceError` si se invocan. Se corrigieron.
- **H-05 (defecto de especificación):** en el reparto de descuentos por línea, la última línea puede recibir un descuento mayor que su subtotal. Insumo concreto en `entregable3/prueba-complementaria.md`. Se documenta con `test.failing` y no se cambia la regla.

## Lo que esta solicitud no cambia

- No cambia el comportamiento de la API ni de `services/pricing.js`.
- No corrige el riesgo de autenticación de `routes/cart.js` (`entregable3/riesgo-residual.md`).

## Cómo verificar

```powershell
npm.cmd ci
npm.cmd run lint
$env:NODE_ENV = 'test'; npm.cmd test
```

---

## 3. Cómo abrir la solicitud sin fusionar

El usuario `johnyavila` no tiene permiso de escritura en `edjo16/ecommerce-api-src`. Se requiere una de estas opciones:

**Opción A: fork.** En GitHub, crear un fork de `edjo16/ecommerce-api-src`. Después, en PowerShell:

```powershell
git remote add fork https://github.com/<usuario-fork>/ecommerce-api-src.git
git push -u fork feature/analisis-estatico-triage-fuzz
```

Abrir un pull request desde el fork hacia `edjo16/ecommerce-api-src`, base `master`, marcado como **draft**. Pegar el texto de la sección "Resumen" en el cuerpo.

**Opción B: permisos de escritura.** Si se otorgan permisos a `johnyavila`:

```powershell
git push -u origin feature/analisis-estatico-triage-fuzz
```

Después abrir el PR como draft desde la interfaz de GitHub.

En ambos casos, no fusionar.
