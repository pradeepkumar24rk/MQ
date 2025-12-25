const {
  NotFoundError,
  ValidationError,
} = require("../../utils/errors/app-errors");
const { CartModel, OrderModel } = require("../models");

class ShoppingRepository {
  async AddToCartItem(customerId, item, qty, isRemove) {
    const cart = await CartModel.findOne({ customerId });
    if (cart) {
      const cartItem = {
        product: item,
        unit: qty,
      };

      let cartItems = cart.items;

      if (cartItems.length > 0) {
        let isExist = false;
        cartItems.map((item) => {
          if (item.product._id.toString() === item._id.toString()) {
            if (isRemove) {
              cartItems.splice(cartItems.indexOf(item), 1);
            } else {
              item.unit = qty;
            }
            isExist = true;
          }
        });

        if (!isExist) {
          cartItems.push(cartItem);
        }
      } else {
        cartItems.push(cartItem);
      }

      cart.items = cartItems;

      return await cart.save();
    } else {
      return await CartModel.create({
        customerId,
        items: [
          {
            product: item,
            unit: qty,
          },
        ],
      });
    }
  }

  async GetCartByCustomerId(customerId) {
    return await CartModel.findOne({ customerId });
  }

  async CreateOrder(orderInput) {
    const cart = await CartModel.findOne({ customerId: orderInput._id });
    if (!cart) {
      throw new NotFoundError("Cart not found for the customer");
    }
    let amount = 0;
    let cartItems = cart.items;
    if (cartItems.length === 0) {
      throw new ValidationError("No items in the cart to place an order");
    }
    cartItems.forEach((item) => {
      amount += item.product.price * item.unit;
    });
    const orderId = `ORDER-${Date.now()}`;
    const order = await OrderModel.create({
      orderId,
      customerId: orderInput.customerId,
      amount,
      status: "received",
      items: cartItems,
    });
    cart.items = [];
    await cart.save();
    return order;
  }
  
  async GetOrdersByCustomerId(customerId) {
    return await OrderModel.findOne({ customerId });
  }
}

module.exports = ShoppingRepository;
