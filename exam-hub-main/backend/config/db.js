import mongoose from "mongoose";

var connectDB = async function () {
  try {
    await mongoose.connect("mongodb://localhost:27017/mcq_assessment");
    console.log("MongoDB connected");
  } catch (error) {
    console.error("Error connecting to DB: ", error.message);
    process.exit(1);
  }
};

export default connectDB;
