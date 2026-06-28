import express from "express";
import { config } from "./config.js";
import { errorHandler } from "./middleware/errorHandler.js";
import bucketRoutes from "./routes/buckets.js";
import objectRoutes from "./routes/objects.js";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ service: "OSS Server", status: "running" });
});

app.use("/api/buckets", bucketRoutes);
app.use("/api/objects", objectRoutes);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`🚀 OSS Server running on http://localhost:${config.port}`);
});
