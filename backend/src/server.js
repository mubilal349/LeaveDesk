import { env } from "./config/env.js";
import app from "./app.js";
import prisma from "./config/database.js";

const server = app.listen(env.PORT, "127.0.0.1", () => {
  console.log("---------------------------------------");
  console.log("       LeaveDesk Backend Server");
  console.log("---------------------------------------");
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Port:        ${env.PORT}`);
  console.log(`Server:      http://localhost:${env.PORT}`);
  console.log(`Health:      http://localhost:${env.PORT}/api/v1/health`);
  console.log("---------------------------------------");
});

let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`\n${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    try {
      await prisma.$disconnect();
      console.log("Database disconnected successfully.");
      process.exit(0);
    } catch (error) {
      console.error("Database shutdown error:", error);
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10000).unref();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
