import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
let io;
export function attachGpsSocket(server){
  const origins=(process.env.CLIENT_ORIGIN||"http://localhost:5173").split(",").map(x=>x.trim());
  io=new Server(server,{cors:{origin:origins,methods:["GET","POST"]}});
  io.use(async(socket,next)=>{try{const token=socket.handshake.auth?.token;if(!token)return next(new Error("Unauthorized"));const payload=jwt.verify(token,process.env.JWT_SECRET);const user=await User.findById(payload.id);if(!user||!user.active)return next(new Error("Unauthorized"));socket.user=user;next()}catch{next(new Error("Unauthorized"))}});
  io.on("connection",socket=>{if(socket.user.role==="admin")socket.join("admins")});
}
export function publishLocation(driverId,location){io?.to("admins").emit("driver:location",{driverId,location})}
