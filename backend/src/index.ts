import dotenv from "dotenv";
dotenv.config();

import path from "path";
import express from "express";
import cors from "cors";
import sequelize from "./config/database";
import "./models";
import { seedDatabase } from "./config/seed";
import authRoutes from "./modules/auth/auth.routes";
import bookRoutes from "./modules/books/book.routes";
import exchangeRoutes from "./modules/exchange/exchange.routes";
import userRoutes from "./modules/users/user.routes";
import { errorHandler } from "./shared/middlewares/error.middleware";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("FATAL ERROR: JWT_SECRET must be at least 32 characters long.");
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT) || 5001;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) =>
    origin
      .trim()
      .replace(/^["']|["']$/g, "")
      .replace(/\/+$/, ""),
  )
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/exchange", exchangeRoutes);
app.use("/api/users", userRoutes);

app.use(errorHandler);

sequelize
  .authenticate()
  .then(() => sequelize.sync())
  .then(async () => {
    console.log("PostgreSQL connected and synced successfully");
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database startup error:", err);
    process.exit(1);
  });
