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
const Cart = require('../models/cart');
const CartItem = require('../models/cartItem');
const Product = require('../models/product');

class CartService {
  static async createCart(userId) {
    return await Cart.create({ userId });
  }

  static async addItemToCart(cartId, productId, quantity) {
    const product = await Product.findByPk(productId);
    if (!product) {
      throw new Error('Product not found');
    }
    
    if (product.inventory < quantity) {
      throw new Error('Not enough inventory available');
    }

    // Check if item already exists in cart
    const existingItem = await CartItem.findOne({
      where: { cartId, productId }
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.inventory < newQuantity) {
        throw new Error('Not enough inventory available');
      }
      existingItem.quantity = newQuantity;
      await existingItem.save();
      return existingItem;
    }

    return await CartItem.create({ cartId, productId, quantity });
  }

  static async getCartItems(cartId) {
    if (isNaN(cartId)) {
      throw new Error('Cart ID should be a number');
    }

    const cart = await Cart.findByPk(cartId)
    if (!cart) {
      return null;
    }

    const items = await CartItem.findAll({
      where: { cartId },
      include: Product,
    });

    let subtotal = 0;
    let totalTax = 0;

    const itemsWithTotals = items.map(item => {
      const itemSubtotal = item.quantity * item.Product.price;
      const itemTax = itemSubtotal * item.Product.taxRate;
      
      subtotal += itemSubtotal;
      totalTax += itemTax;

      return {
        ...item.toJSON(),
        itemSubtotal,
        itemTax
      };
    });

    return {
      items: itemsWithTotals,
      summary: {
        subtotal,
        totalTax,
        total: subtotal + totalTax
      }
    };
  }

  static async updateCartItem(itemId, quantity) {
    const cartItem = await CartItem.findByPk(itemId, {
      include: Product
    });
    
    if (!cartItem) {
      throw new Error('Item not found');
    }

    if (cartItem.Product.inventory < quantity) {
      throw new Error('Not enough inventory available');
    }

    cartItem.quantity = quantity;
    await cartItem.save();
    return cartItem;
  }

  static async removeCartItem(itemId) {
    const cartItem = await CartItem.findByPk(itemId);
    if (!cartItem) {
      throw new Error('Item not found');
    }
    await cartItem.destroy();
  }
}

module.exports = CartService;
```

## Modelos que usa el servicio

`models/cart.js`:

```js
const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');

const Cart = sequelize.define('Cart', {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'open',
  },
});

module.exports = Cart;
```

`models/cartItem.js`:

```js
const { sequelize } = require('./index');
const { DataTypes } = require('sequelize');
const Cart = require('./cart');
const Product = require('./product');

const CartItem = sequelize.define('CartItem', {
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
});

CartItem.belongsTo(Cart, { foreignKey: 'cartId' });
CartItem.belongsTo(Product, { foreignKey: 'productId' });

module.exports = CartItem;
```

`models/product.js`:

```js
const { DataTypes } = require('sequelize');
const { sequelize } = require('./index');
const Category = require('./category');

const Product = sequelize.define('Product', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  inventory: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  taxRate: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 1  // Represents tax rate as decimal (e.g., 0.1 for 10%)
    }
  }
});

Product.belongsTo(Category, { foreignKey: 'categoryId' });

module.exports = Product;
```

## Especificación del carrito

### Alta de un ítem

`CartService.addItemToCart(cartId, productId, quantity)` agrega la cantidad solo cuando el producto existe y `quantity` es un entero mayor que cero que no supera el inventario. Si el producto ya está en el carrito, la cantidad nueva es la suma, y esa suma tampoco puede superar el inventario.

### Ítem y carrito de la URL

El ítem que se actualiza con `PUT /cart/:cartId/items/:itemId`, o se elimina con `DELETE /cart/:cartId/items/:itemId`, pertenece al carrito indicado en la URL.

### Total al consultar el carrito

`GET /cart/:cartId/items` usa el precio y el `taxRate` vigentes del producto:

- subtotal de línea = cantidad × precio
- impuesto de línea = subtotal de línea × `taxRate`
- `summary.subtotal` = suma de los subtotales de línea
- `summary.totalTax` = suma de los impuestos de línea
- `summary.total` = `summary.subtotal` + `summary.totalTax`

Esa consulta no aplica cupón ni envío. No es el total cobrado.

### Texto de los errores

El JSON es `{ "error": "<texto>" }`.

| Situación | Estado | Texto |
| --- | --- | --- |
| Carrito inexistente | 404 | `Cart doesn't exist` |
| Id de carrito no numérico | 400 | `Cart ID should be a number` |
| Cantidad que no es un entero mayor que cero | 400 | `Quantity must be a positive integer` |
| Inventario insuficiente | 400 | `Not enough inventory available` |
| Producto de la línea inexistente | 400 | `Product not found` |
