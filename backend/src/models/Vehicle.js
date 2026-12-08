import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true },
  registration: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: String, fuel: String, seats: Number,
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("Vehicle", schema);
