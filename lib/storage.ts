// lib/storage.ts
import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

/**
 * Object storage for user uploads.
 *
 * Avatars used to be written to `public/avatars/` with fs.writeFile. That
 * cannot work in any serverless deployment (read-only filesystem) and the
 * directory did not exist, so uploads failed in every environment.
 *
 * S3-compatible: set S3_ENDPOINT to point at Cloudflare R2, MinIO, etc.
 */
const S3_BUCKET = process.env.S3_BUCKET;
const S3_PUBLIC_URL = process.env.S3_PUBLIC_URL;

const s3 = new S3Client({
  region: process.env.AWS_REGION ?? "us-east-1",
  ...(process.env.S3_ENDPOINT
    ? { endpoint: process.env.S3_ENDPOINT, forcePathStyle: true }
    : {}),
});

export function isStorageConfigured(): boolean {
  return Boolean(S3_BUCKET && S3_PUBLIC_URL);
}

export async function uploadPublicObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  if (!S3_BUCKET || !S3_PUBLIC_URL) {
    throw new Error(
      "Object storage is not configured — set S3_BUCKET and S3_PUBLIC_URL"
    );
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return `${S3_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
}

/** Where a user's pictures live. Everything under it goes with the account. */
export const avatarFolder = (userId: string) => `avatars/${userId}/`;

/** Delete everything stored under a folder. Does nothing without storage. */
export async function deleteFolder(prefix: string): Promise<void> {
  if (!isStorageConfigured()) return;
  // An empty prefix matches the whole bucket.
  if (!/[^/]\/$/.test(prefix)) throw new Error(`Not a folder: "${prefix}"`);

  let ContinuationToken: string | undefined;
  do {
    const page = await s3.send(
      new ListObjectsV2Command({
        Bucket: S3_BUCKET,
        Prefix: prefix,
        ContinuationToken,
      })
    );
    const keys = (page.Contents ?? []).map(({ Key }) => ({ Key }));
    if (keys.length > 0) {
      const { Errors: failed } = await s3.send(
        new DeleteObjectsCommand({
          Bucket: S3_BUCKET,
          Delete: { Objects: keys, Quiet: true },
        })
      );
      // S3 answers 200 even when some of the files are still there.
      if (failed?.length) {
        throw new Error(`Could not delete ${failed.length} files in ${prefix}`);
      }
    }
    ContinuationToken = page.NextContinuationToken;
  } while (ContinuationToken);
}
