const mongoose = require("mongoose");

async function connectDB() {
  const conn = await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log(`MongoDB connected: ${conn.connection.host}`);
}

module.exports = connectDB;
