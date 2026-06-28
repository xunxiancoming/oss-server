import {
  S3Client,
  ListBucketsCommand,
  CreateBucketCommand,
  DeleteBucketCommand,
  HeadBucketCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  CopyObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { config } from "../config.js";

const s3 = new S3Client({
  endpoint: `http://${config.minio.endpoint}:${config.minio.port}`,
  region: "us-east-1",
  credentials: {
    accessKeyId: config.minio.accessKey,
    secretAccessKey: config.minio.secretKey,
  },
  forcePathStyle: true,
});

export const listBuckets = () => s3.send(new ListBucketsCommand({}));

export const createBucket = (bucket) =>
  s3.send(new CreateBucketCommand({ Bucket: bucket }));

export const deleteBucket = (bucket) =>
  s3.send(new DeleteBucketCommand({ Bucket: bucket }));

export const headBucket = (bucket) =>
  s3.send(new HeadBucketCommand({ Bucket: bucket }));

export const listObjects = (bucket, prefix) =>
  s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix }));

export const putObject = (bucket, key, body, contentType) =>
  s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );

export const getObject = (bucket, key) =>
  s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));

export const deleteObject = (bucket, key) =>
  s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));

export const copyObject = (bucket, source, dest) =>
  s3.send(
    new CopyObjectCommand({
      Bucket: bucket,
      CopySource: `/${bucket}/${source}`,
      Key: dest,
    })
  );

export const generatePresignedUrl = (bucket, key, expiresIn = 3600) =>
  getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn }
  );
