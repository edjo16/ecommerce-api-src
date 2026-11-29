# Riesgo residual de la API: acceso sin autenticación ni pertenencia de carrito

**Riesgo:** cualquier cliente que conozca un identificador de carrito puede leer, modificar y cobrar carritos que no le pertenecen.

**Evidencia (análisis estático, `routes/cart.js` y `services/`):**

- Ninguna ruta tiene autenticación ni autorización (sin coincidencias para `auth`, `token`, `jwt`, `middleware` o `req.user`).
- Las rutas `PUT /cart/:cartId/items/:itemId` y `DELETE /cart/:cartId/items/:itemId` no pasan `cartId` al servicio (líneas 46 y 56). Cualquier ítem puede modificarse o eliminarse con cualquier `cartId` en la URL. La especificación exige lo contrario en la sección "Ítem y carrito de la URL".
- Los identificadores son enteros autoincrementales, así que son fáciles de enumerar.
- `GET /cart/:cartId/order` devuelve el pedido completo (líneas, precios, descuentos e impuestos). `POST /cart/:cartId/checkout` cobra el carrito y descuenta inventario.

**Escenario plausible:** un tercero enumera identificadores de carrito, lee los pedidos ajenos, elimina ítems de carritos de otros clientes, y cobra carritos ajenos con cupones que no le corresponden. Como el checkout descuenta inventario, también puede agotar productos (denegación de servicio para la tienda).

**Probabilidad:** alta si la API se expone sin una capa previa de autenticación. El README no define requisitos de autenticación, así que el riesgo no está cubierto por ningún control documentado.

**Impacto:** alto. Exposición de datos de pedidos, modificación de carritos ajenos, cobros indebidos y pérdida de inventario.

**Riesgo residual:** alto mientras no existan autenticación y comprobación de pertenencia del carrito en cada ruta. La corrección de la regla de la especificación (pasar `cartId` a `updateCartItem` y `removeCartItem`) reduce el primer escenario, pero no cubre lectura ni cobro sin identidad.

**Mitigación sugerida:** autenticar cada petición, asociar el carrito a un usuario y verificar la pertenencia antes de cualquier operación; pasar `cartId` a los métodos del servicio; usar identificadores no enumerables para carritos y pedidos.
