import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, lowercase: true, trim: true, sparse: true, unique: true },
  mobile: { type: String, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["admin", "driver"], default: "driver", required: true },
  driverProfile: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", default: null },
  active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
