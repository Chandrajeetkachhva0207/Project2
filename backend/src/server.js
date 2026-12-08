import "dotenv/config";
import http from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { attachGpsSocket } from "./utils/gpsSocket.js";

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
attachGpsSocket(server);

connectDB()
  .then(() => server.listen(PORT, () => console.log(`Vaishnavi API running on port ${PORT}`)))
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
