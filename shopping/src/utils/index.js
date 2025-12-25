const { default: axios } = require("axios");
const { EXCHANGE_NAME, MESSAGE_BROKER_URL, QUEUE_NAME } = require("../config");
const amqplib = require("amqplib");
const jwt = require("jsonwebtoken");
const { APP_SECRET } = require("../config");

module.exports.ValidateToken = async (req) => {
  const signature = req.get("Authorization");

  if (signature) {
    const payload = await jwt.verify(signature.split(" ")[1], APP_SECRET);
    if (payload) {
      req.user = payload;
      return true;
    }
  }
  return false;
};

module.exports.FormData = (data) => {
  if (data) {
    return { data };
  } else {
    throw new Error("Data Not found!");
  }
};

// module.exports.PublishCustomerEvent = (payload)=>{
//   axios.post('http://localhost:8001/app-events',{
//     payload
//   })
// }

// create channel for rabbitmq
module.exports.CreateChannel = async (connection) => {
  try {
    const connection = await amqplib.connect(MESSAGE_BROKER_URL);
    const channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE_NAME, "direct", false); // it's kind of distributed our message between different queues depends on certain configuration.
    return channel;
  } catch (err) {
    throw err;
  }
};

// publish message to rabbitmq
module.exports.PublishMessage = async (channel, bindingKey, message) => {
  try {
    await channel.publish(EXCHANGE_NAME, bindingKey, Buffer.from(message));
    console.log("Message published successfully", message);
  } catch (err) {
    throw err;
  }
};

// subscribe message from rabbitmq
module.exports.SubscribeMessage = async (channel, service, bindingKey) => {
  try {
    const appQueue = await channel.assertQueue(QUEUE_NAME);
    channel.bindQueue(appQueue.queue, EXCHANGE_NAME, bindingKey);
    channel.consume(appQueue.queue, (data) => {
      console.log("Message received successfully");
      console.log(data.content.toString());
      channel.ack(data);
      service.SubscribeEvents(data.content.toString());
    });
  } catch (err) {
    throw err;
  }
};
