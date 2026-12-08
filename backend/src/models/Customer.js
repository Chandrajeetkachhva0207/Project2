import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  contact: String, mobile: String, email: String, address: String
}, { timestamps: true });
export default mongoose.model("Customer", schema);
