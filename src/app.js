import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import clientRoutes from "./routes/clients.js";
import stageRoutes from "./routes/stages.js";

import { createClientStagesMiddleware } from "./middleware/clientMiddleware.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(createClientStagesMiddleware);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/stages", stageRoutes);

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Server is running" });
});

app.use((err, req, res, next) => {
  res.status(500).json({ 
    success: false, 
    message: 'حدث خطأ في الخادم' 
  });
});

app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'المورد غير موجود' 
  });
});

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      // Server started successfully
    });
  })
  .catch((error) => {
    process.exit(1);
  });

export default app;