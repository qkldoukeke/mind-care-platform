import { CreateBucketCommand, HeadBucketCommand, PutBucketPolicyCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "../config/env.js";

export const storageClient = new S3Client({
  endpoint: `http://${env.minio.endpoint}:${env.minio.port}`,
  region: "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.minio.accessKey,
    secretAccessKey: env.minio.secretKey
  }
});

let bucketReady = false;

export const ensureBucket = async () => {
  if (bucketReady) return;
  try {
    await storageClient.send(new HeadBucketCommand({ Bucket: env.minio.bucket }));
  } catch {
    await storageClient.send(new CreateBucketCommand({ Bucket: env.minio.bucket }));
  }
  await storageClient.send(new PutBucketPolicyCommand({
    Bucket: env.minio.bucket,
    Policy: JSON.stringify({
      Version: "2012-10-17",
      Statement: [{
        Effect: "Allow",
        Principal: "*",
        Action: ["s3:GetObject"],
        Resource: [`arn:aws:s3:::${env.minio.bucket}/*`]
      }]
    })
  }));
  bucketReady = true;
};

export const uploadObject = async ({ buffer, key, contentType }) => {
  await ensureBucket();
  await storageClient.send(new PutObjectCommand({
    Bucket: env.minio.bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType
  }));

  return `http://${env.minio.endpoint}:${env.minio.port}/${env.minio.bucket}/${key}`;
};
