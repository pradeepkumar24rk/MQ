const {
  ValidationError,
  NotFoundError,
} = require("../../utils/errors/app-errors");
const { CustomerModel } = require("../models");
const mongoose = require("mongoose");

class CustomerRepository {
  async CreateCustomer({ email, phone, password, salt }) {
    const customer = new CustomerModel({
      email,
      phone,
      password,
      salt,
    });
    const customerRes = await customer.save();
    return customerRes;
  }

  async FindCustomer({ email }) {
    return CustomerModel.findOne({ email });
  }
  
  async FindCustomerById(customerId) {
    return CustomerModel.findById(customerId);
  }

  async WishList(customerId) {
    //throw new ValidationError("Test Error");
    const profile = await CustomerModel.findById(customerId).populate(
      "wishlist"
    );
    return profile.wishlist;
  }

  async AddWishListItem(
    customerId,
    { _id, name, desc, price, available, banner }
  ) {
    const product = {
      _id,
      name,
      desc,
      price,
      available,
      banner,
    };

    const profile = await CustomerModel.findById(customerId).populate(
      "wishlist"
    );

    if (profile) {
      let wishlist = profile.wishlist;

      if (wishlist.length > 0) {
        let isExist = false;
        wishlist.map((item) => {
          if (item._id.toString() === product._id.toString()) {
            const index = wishlist.indexOf(item);
            wishlist.splice(index, 1);
            isExist = true;
          }
        });
        if (!isExist) {
          wishlist.push(product);
        }
      } else {
        wishlist.push(product);
      }
      profile.wishlist = wishlist;
    }
    const profileResult = await profile.save();
    return profileResult.wishlist;
  }

  async AddToCartItem(customerId, { _id, name, banner, price }, qty, isRemove) {
    const profile = await CustomerModel.findById(customerId).populate("cart");
    if (profile) {
      const cartItem = {
        product: { _id, name, price, banner },
        unit: qty,
      };

      let cartItems = profile.cart;

      if (cartItems.length > 0) {
        let isExist = false;
        cartItems.map((item) => {
          if (item.product._id.toString() === _id.toString()) {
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

      profile.cart = cartItems;

      return await profile.save();
    }
    throw new ValidationError("Unable to find customer profile");
  }

  async GetCartItems(customerId) {
    const profile = await CustomerModel.findById(customerId).populate("cart");
    return profile.cart;
  }

  async AddToOrderItem({ customerId, order }) {
    const profile = await CustomerModel.findById(customerId);
    if (!profile) throw new NotFoundError("Unable to find customer profile");
    if (profile.orders == undefined) {
      profile.orders = [];
    }
    profile.orders.push(order);

    profile.cart = [];

    const profileResult = await profile.save();

    return profileResult;
  }
}

module.exports = CustomerRepository;
