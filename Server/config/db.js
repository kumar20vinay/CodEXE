const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", false);
    const conn = await mongoose.connect(process.env.MONGO_SERVER_URI);
    console.log(`MongoDB Connected: ${process.env.PORT}`.cyan.underline);
  } catch (e) {
    console.error("MongoDB connection failed:", e.message);
    // Exiting kills the Vercel function (500 FUNCTION_INVOCATION_FAILED);
    // only exit when running as a standalone server.
    if (!process.env.VERCEL) process.exit(1);
  }
};

module.exports = connectDB;
