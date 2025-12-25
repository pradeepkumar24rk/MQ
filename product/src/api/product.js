const { CUSTOMER_BINDING_KEY,SHOPPING_BINDING_KEY } = require("../config");
const ProductServices = require("../services/product-service");
const { PublishMessage } = require("../utils");
const userAuth = require("./middleware/auth");

module.exports = (app, channel) => {
  const service = new ProductServices();

  app.post("/product/create", async (req, res,next) => {
    try {
      const { name, desc, type, unit, price, available, suplier, banner } =
        req.body;
      const { data } = await service.CreateProduct({
        name,
        desc,
        type,
        unit,
        price,
        available,
        suplier,
        banner,
      });
      return res.json(data);
    } catch (error) {
      next(error);
    }
  });

  app.put("/wishlist", userAuth, async (req, res,next) => {
    try {
      const { _id } = req.user;
      const { data } = await service.GetProductPayload(
        _id,
        { productId: req.body._id },
        "ADD_TO_WISHLIST"
      );
      //PublishCustomerEvent(data) //webhook calls

      PublishMessage(channel, CUSTOMER_BINDING_KEY, JSON.stringify(data));

      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  });
  
  app.put("/cart", userAuth, async (req, res,next) => {
    try {
      const { _id } = req.user;
      const { data } = await service.GetProductPayload(
        _id, { productId: req.body._id, qty: req.body.qty },"ADD_TO_CART");
        
      PublishMessage(channel, CUSTOMER_BINDING_KEY, JSON.stringify(data));
      PublishMessage(channel, SHOPPING_BINDING_KEY, JSON.stringify(data));
      
      return res.status(200).json(data);
    } catch (error) {
      next(error);
    }
  })

  app.get("/whoami", (req, res) => {
    return res.status(200).json({
      msg: "/product: I am product",
    });
  });
};
