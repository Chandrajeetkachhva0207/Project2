import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
await mongoose.connect(process.env.MONGODB_URI);
const [name,username,password]=process.argv.slice(2);
if(!name||!username||!password||password.length<8){console.error('Usage: npm run seed:admin -- "Admin Name" adminusername "StrongPassword"');process.exit(1)}
const normalized=username.toLowerCase();
const existing=await User.findOne({$or:[{username:normalized},{role:"admin"}]});
if(existing){console.error("An admin or this username already exists. No changes made.");process.exit(1)}
await User.create({name,username:normalized,passwordHash:await bcrypt.hash(password,12),role:"admin"});
console.log("Admin account created:",normalized);
await mongoose.disconnect();
