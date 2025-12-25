const { ProductRepository } = require("../database");
const { FormData } = require("../utils");
const { ValidationError } = require("../utils/errors/app-errors");

class ProductServices {
  constructor() {
    this.repository = new ProductRepository();
  }

  async CreateProduct(productInput) {
    const productRes = await this.repository.CreateProduct(productInput);
    // console.log("service " + FormData(productRes));
    return FormData(productRes);
  }

  async GetProductPayload(userId, { productId }, event) {
    const product = await this.repository.FindById(productId);

    if (!product) {
      throw new ValidationError("Product not found");
    }
      const payload = {
        event,
        data: { userId, product },
      };
      return FormData(payload);
    
  }
}

module.exports = ProductServices;
