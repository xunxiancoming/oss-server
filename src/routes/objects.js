import { Router } from "express";
import multer from "multer";
import { createReadStream } from "fs";
import { unlink } from "fs/promises";
import {
  listObjects,
  putObject,
  getObject,
  deleteObject,
  copyObject,
  generatePresignedUrl,
} from "../services/s3.js";

const router = Router();
const upload = multer({ dest: "uploads/" });

function fixEncoding(str) {
  try {
    return Buffer.from(str, "latin1").toString("utf8");
  } catch {
    return str;
  }
}

function safeDecodeKey(encodedKey) {
  try {
    return decodeURIComponent(encodedKey);
  } catch {
    try {
      return Buffer.from(encodedKey, "latin1").toString("utf8");
    } catch {
      return encodedKey;
    }
  }
}

function extractKey(req, prefixPath) {
  const raw = req.originalUrl;
  const idx = raw.indexOf(prefixPath);
  if (idx === -1) return "";
  return safeDecodeKey(raw.slice(idx + prefixPath.length));
}

router.get("/:bucket", async (req, res, next) => {
  try {
    const { prefix } = req.query;
    const data = await listObjects(req.params.bucket, prefix);
    res.json({ success: true, objects: data.Contents || [] });
  } catch (err) {
    next(err);
  }
});

router.post("/:bucket/upload", upload.single("file"), async (req, res, next) => {
  try {
    const key = req.body.key || fixEncoding(req.file.originalname);
    const stream = createReadStream(req.file.path);
    await putObject(req.params.bucket, key, stream, req.file.mimetype);
    await unlink(req.file.path);
    res.status(201).json({ success: true, key });
  } catch (err) {
    next(err);
  }
});

router.get("/:bucket/download/*", async (req, res, next) => {
  try {
    const key = extractKey(req, `/api/objects/${req.params.bucket}/download/`);
    const data = await getObject(req.params.bucket, key);
    res.setHeader("Content-Type", data.ContentType);
    res.setHeader("Content-Length", data.ContentLength);
    data.Body.pipe(res);
  } catch (err) {
    next(err);
  }
});

router.delete("/:bucket/*", async (req, res, next) => {
  try {
    const key = extractKey(req, `/api/objects/${req.params.bucket}/`);
    await deleteObject(req.params.bucket, key);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.post("/:bucket/copy", async (req, res, next) => {
  try {
    const { source, dest } = req.body;
    await copyObject(req.params.bucket, source, dest);
    res.json({ success: true, source, dest });
  } catch (err) {
    next(err);
  }
});

router.post("/:bucket/presigned", async (req, res, next) => {
  try {
    const { key, expiresIn } = req.body;
    const url = await generatePresignedUrl(req.params.bucket, key, expiresIn);
    res.json({ success: true, url });
  } catch (err) {
    next(err);
  }
});

export default router;
