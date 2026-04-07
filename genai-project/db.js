import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/genai-chat");
    console.log("MongoDB connected");
  } catch (error) {
    console.error(error);
  }
};

export default connectDB;