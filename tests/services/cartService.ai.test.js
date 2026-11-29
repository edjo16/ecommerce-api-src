jest.mock('../../models/cart', () => ({
  findByPk: jest.fn()
}));

jest.mock('../../models/cartItem', () => ({
  findOne: jest.fn(),
  create: jest.fn()
}));

jest.mock('../../models/product', () => ({
  findByPk: jest.fn()
}));

const CartService = require('../../services/cartService');
const Cart = require('../../models/cart');
const CartItem = require('../../models/cartItem');
const Product = require('../../models/product');

describe('CartService AI-generated regression cases', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it.failing('rejects fractional quantities when adding a product (H-03)', async () => {
    Product.findByPk.mockResolvedValue({ id: 1, inventory: 10 });
    CartItem.findOne.mockResolvedValue(null);

    await expect(CartService.addItemToCart(1, 1, 1.5)).rejects.toThrow();
    expect(CartItem.create).not.toHaveBeenCalled();
  });

  it.failing('rejects an empty cart ID before querying the cart (H-04)', async () => {
    await expect(CartService.getCartItems('')).rejects.toThrow(
      'Cart ID should be a number'
    );
    expect(Cart.findByPk).not.toHaveBeenCalled();
  });
});
