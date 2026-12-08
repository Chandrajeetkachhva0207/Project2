import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Driver from "../models/Driver.js";
import { protect, allow } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const router = Router();
const publicUser = u => ({ id: u._id, name: u.name, username: u.username, email: u.email, role: u.role, driverId: u.driverProfile?._id || u.driverProfile || null });
router.post("/login", asyncHandler(async (req,res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: "Username and password are required" });
  const user = await User.findOne({ username: String(username).toLowerCase().trim() }).select("+passwordHash").populate("driverProfile");
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: "Invalid username or password" });
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
  res.json({ token, user: publicUser(user) });
}));
router.get("/me", protect, (req,res) => res.json({ user: publicUser(req.user) }));
router.post("/drivers", protect, allow("admin"), asyncHandler(async (req,res) => {
  const { name, username, password, mobile, email, license } = req.body;
  if (!name || !username || !password || !mobile) return res.status(400).json({ message: "Name, username, password and mobile are required" });
  if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters" });
  const normalized = username.toLowerCase().trim();
  if (await User.findOne({ username: normalized })) return res.status(409).json({ message: "Username already exists" });
  const driver = await Driver.create({ name, mobile, email, license });
  try {
    const user = await User.create({ name, username: normalized, email, mobile, passwordHash: await bcrypt.hash(password, 12), role: "driver", driverProfile: driver._id });
    driver.user = user._id; await driver.save();
    res.status(201).json({ driver: { id: driver._id, name, mobile, email, license, active: true }, login: { username: normalized } });
  } catch (e) { await Driver.findByIdAndDelete(driver._id); throw e; }
}));
router.patch("/drivers/:id/credentials", protect, allow("admin"), asyncHandler(async (req,res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ message: "Driver not found" });
  const user = await User.findById(driver.user);
  if (!user) return res.status(404).json({ message: "Driver login not found" });
  if (req.body.username) user.username = req.body.username.toLowerCase().trim();
  if (req.body.password) {
    if (req.body.password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters" });
    user.passwordHash = await bcrypt.hash(req.body.password, 12);
  }
  await user.save(); res.json({ message: "Driver credentials updated" });
}));
export default router;
