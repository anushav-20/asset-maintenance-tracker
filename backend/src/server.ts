import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import assetRoutes from "./routes/assets";
import maintenanceRoutes from "./routes/maintenance";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/assets", assetRoutes);
app.use("/api/maintenance", maintenanceRoutes);

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => console.log(`Asset Maintenance backend running on port ${PORT}`));
