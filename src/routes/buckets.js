import { Router } from "express";
import {
  listBuckets,
  createBucket,
  deleteBucket,
  headBucket,
} from "../services/s3.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await listBuckets();
    res.json({ success: true, buckets: data.Buckets });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { bucket } = req.body;
    if (!bucket) return res.status(400).json({ success: false, error: "bucket name required" });
    await createBucket(bucket);
    res.status(201).json({ success: true, bucket });
  } catch (err) {
    next(err);
  }
});

router.delete("/:name", async (req, res, next) => {
  try {
    await deleteBucket(req.params.name);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.get("/:name/exists", async (req, res, next) => {
  try {
    await headBucket(req.params.name);
    res.json({ success: true, exists: true });
  } catch (err) {
    if (err.name === "NotFound") {
      return res.json({ success: true, exists: false });
    }
    next(err);
  }
});

export default router;
