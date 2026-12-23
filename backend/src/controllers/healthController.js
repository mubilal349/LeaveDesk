import prisma from "../config/database.js";

export const getHealth = async (req, res) => {
  let databaseStatus = "connected";

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    databaseStatus = "disconnected";
  }

  const isHealthy = databaseStatus === "connected";

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    message: isHealthy
      ? "LeaveDesk API is running successfully."
      : "LeaveDesk API is running, but the database is unavailable.",
    data: {
      application: "LeaveDesk",
      environment: process.env.NODE_ENV,
      server: "running",
      database: databaseStatus,
      timestamp: new Date().toISOString(),
    },
  });
};
