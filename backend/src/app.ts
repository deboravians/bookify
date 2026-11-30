import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config";
import { errorHandler } from "./middlewares/error.middleware";
import { requireAdmin } from "./middlewares/auth.middleware";
import { authRoutes } from "./routes/auth.routes";
import { studentRoutes } from "./routes/student.routes";
import { teacherRoutes } from "./routes/teacher.routes";
import { classificationRoutes } from "./routes/classification.routes";
import { bookRoutes } from "./routes/book.routes";
import { loanRoutes } from "./routes/loan.routes";
import { returnRoutes } from "./routes/return.routes";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api", requireAdmin);
app.use("/api/students", studentRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/classifications", classificationRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/returns", returnRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use(errorHandler);
