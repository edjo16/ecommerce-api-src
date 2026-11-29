# Prompt: pruebas automatizadas para `services/cartService.js`

## Rol y objetivo

Eres un ingeniero de QA. Escribe un único archivo de pruebas automatizadas con Jest para el servicio `CartService`. Las pruebas deben verificar el comportamiento que indica la especificación de este prompt, no solo lo que hace el código actual.

## Entrega

- Entrega únicamente el contenido de un archivo de pruebas Jest en CommonJS.
- El archivo se guardará como `tests/services/cartService.test.js`. Las rutas de `require` y de `jest.mock` deben ser relativas a esa carpeta (`../../services/...`, `../../models/...`).
- No añadas texto fuera del código. Puedes usar comentarios breves dentro del archivo.

## Entorno

- Node.js 22 y Jest 29.
- Usa `jest.mock` para los modelos `Cart`, `CartItem` y `Product`. No uses base de datos.
- Cada prueba debe ser independiente: reinicia los mocks antes de cada una.

## Qué cubrir

- Clases válidas, inválidas y valores límite de cada método público del servicio.
- Aserciones concretas: valores de retorno, llamadas a los modelos con sus argumentos, y mensajes exactos de error cuando la especificación los define.
- Si el código no cumple la especificación, la prueba debe seguir la especificación. No adaptes la prueba al código.
- Nombra cada prueba con el formato `descripción | clase valida|invalida|limite`.

## Código bajo prueba: `services/cartService.js`

```js
{{CARTSERVICE}}
```

## Modelos que usa el servicio

`models/cart.js`:

```js
{{CART}}
```

`models/cartItem.js`:

```js
{{CARTITEM}}
```

`models/product.js`:

```js
{{PRODUCT}}
```

## Especificación del carrito

{{REGLAS}}
