const mongoose = require("mongoose");

const connection = async () => {
  try {
    mongoose.set("strictQuery", false);
    const connection = await mongoose.connect(process.env.MONGODB_URL);

    console.log(`Connected to MongoDB ${connection.connection.host}`);
  } catch (err) {
    console.log(err);
  }
};

module.exports = connection;
