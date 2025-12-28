const { CustomerRepository } = require("../database");
const {
  GenerateSalt,
  GeneratePassword,
  FormData,
  ValidatePassword,
  GenerateToken,
} = require("../utils");
const {
  NotFoundError,
  ValidationError,
} = require("../utils/errors/app-errors");

class CustomerServices {
  constructor() {
    this.repository = new CustomerRepository();
  }

  async SignUp(userInputs) {
    const { email, password, phone } = userInputs;
    let salt = await GenerateSalt();
    let userPassword = await GeneratePassword(password, salt);
    const existingCustomer = await this.repository.CreateCustomer({
      email,
      password: userPassword,
      phone,
      salt,
    });
    return { id: existingCustomer };
  }

  async Login(userInputs) {
    const { email, password } = userInputs;
    const existingCustomer = await this.repository.FindCustomer({
      email,
    });

    if (!existingCustomer) {
      throw new NotFoundError("Customer not found");
    }

    const validatePassword = await ValidatePassword(
      existingCustomer.password,
      password,
      existingCustomer.salt
    );

    if (!validatePassword) {
      throw new ValidationError("Invalid Password");
    }

    const token = GenerateToken({
      email: existingCustomer.email,
      _id: existingCustomer._id,
    });
    return { _id: existingCustomer._id, token };
  }
  
  async GetCustomerById(customerId) {
    return this.repository.FindCustomerById(customerId);
  }

  async GetWishList(customerId) {
    return this.repository.WishList(customerId);
  }

  async AddToWishlist(customerId, product) {
    return this.repository.AddWishListItem(customerId, product);
  }

  async AddToCart(customerId, product, qty, isRemove = false) {
    return this.repository.AddToCartItem(customerId, product, qty, isRemove);
  }

  async GetCart(customerId) {
    return this.repository.GetCartItems(customerId);
  }

  async AddToOrder(orderInput) {
    return this.repository.AddToOrderItem(orderInput);
  }

  async SubscribeEvents(payload) {
    payload = JSON.parse(payload);
    const { event, data } = payload;
    const { userId, product, qty, order } = data;

    switch (event) {
      case "ADD_TO_WISHLIST":
      case "REMOVE_FROM_WISHLIST":
        this.AddToWishlist(userId, product);
        break;
      case "ADD_TO_CART":
        this.AddToCart(userId, product, qty);
        break;
      case "REMOVE_FROM_CART":
        this.AddToCart(userId, product, qty, true);
        break;
      case "CREATE_ORDER":
        this.AddToOrder({ customerId: userId, order });
        break;
      default:
        break;
    }
  }
}

module.exports = CustomerServices;
