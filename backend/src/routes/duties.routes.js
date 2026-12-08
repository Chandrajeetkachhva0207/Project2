import { Router } from "express"; import Duty from "../models/Duty.js"; import { protect, allow } from "../middleware/auth.js"; import { asyncHandler } from "../utils/asyncHandler.js";
const r = Router(); r.use(protect);
const scope = (user) =>
  user.role === "admin"
    ? {}
    : { driver: user.driverProfile?._id ?? null };
r.get("/", asyncHandler(async (q, s) => s.json(await Duty.find(scope(q.user)).populate("driver vehicle customer").sort({ createdAt: -1 }))));
r.get("/:id", asyncHandler(async (q, s) => { const d = await Duty.findOne({ _id: q.params.id, ...scope(q.user) }).populate("driver vehicle customer"); if (!d) return s.status(404).json({ message: "Duty not found" }); s.json(d) }));
r.post("/", allow("admin"), asyncHandler(async (q, s) => s.status(201).json(await Duty.create(q.body))));
r.patch("/:id", asyncHandler(async (q, s) => { const d = await Duty.findOne({ _id: q.params.id, ...scope(q.user) }); if (!d) return s.status(404).json({ message: "Duty not found" }); const allowedAdmin = ["company", "passenger", "mobile", "driver", "vehicle", "customer", "reportingDate", "reportingTime", "startDate", "endDate", "pickup", "destination", "route", "instructions", "status"]; const allowedDriver = ["status", "startKm", "endKm", "startedAt", "endedAt", "signature", "signedAt", "fuel", "expenses"]; const keys = q.user.role === "admin" ? allowedAdmin : allowedDriver; for (const [k, v] of Object.entries(q.body)) if (keys.includes(k)) d[k] = v; await d.save(); s.json(d) }));
r.delete("/:id", allow("admin"), asyncHandler(async (q, s) => { const d = await Duty.findByIdAndDelete(q.params.id); if (!d) return s.status(404).json({ message: "Duty not found" }); s.json({ message: "Duty deleted" }) }));
export default r;
