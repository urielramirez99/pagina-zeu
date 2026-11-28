import mongoose from "mongoose";
import ENVIROMENT from "./enviroment.js";

export const connectToMongoDB = async () => {
    await mongoose.connect(ENVIROMENT.MONGO_DB_URL)
}

export default mongoose
