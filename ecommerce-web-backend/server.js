import express from "express";
import { connectDB, disconnectDB } from "./config/db.js";

const app = express();

async function startServer() {
  try {
    // Wait for the database before starting the server
    await connectDB();

    app.listen(5000, () => {
      console.log(" Server running on port 5000");
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("Stopping server...");
  await disconnectDB();
  process.exit(0);
});

startServer();
