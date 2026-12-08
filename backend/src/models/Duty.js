import mongoose from "mongoose";
const fuelSchema = new mongoose.Schema({ litres: Number, amount: Number, date: String, receipt: String, station: String }, { _id: true });
const expenseSchema = new mongoose.Schema({ kind: { type: String, enum: ["Parking","Toll","Other"] }, amount: Number, description: String, receipt: String }, { _id: true });
const schema = new mongoose.Schema({
  dutyCode: { type: String, required: true, unique: true },
  company: String, passenger: String, mobile: String,
  driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", required: true },
  vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
  reportingDate: String, reportingTime: String, startDate: String, endDate: String,
  pickup: String, destination: String, route: String, instructions: String,
  status: { type: String, enum: ["upcoming","ongoing","completed","cancelled"], default: "upcoming" },
  startKm: Number, endKm: Number, startedAt: Date, endedAt: Date,
  signature: String, signedAt: Date,
  fuel: [fuelSchema], expenses: [expenseSchema]
}, { timestamps: true });
export default mongoose.model("Duty", schema);
