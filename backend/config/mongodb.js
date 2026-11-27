import mongoose from "mongoose";

const connectDB = async () => {
  mongoose.connection.on("connected", () => console.log("Database Connected"));
  mongoose.connection.on("error", (error) => console.log("Database Error:", error.message));

  try {
    await mongoose.connect(`${process.env.MONGODB_URI}/prescripto`);
  } catch (error) {
    console.log("Database unavailable:", error.message);
  }
};

export default connectDB;
