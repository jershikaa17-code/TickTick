import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { env } from './env';

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function usingLocalStorage(): boolean {
  return !env.STORAGE_BUCKET;
}

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: env.STORAGE_REGION ?? 'auto',
      endpoint: env.STORAGE_ENDPOINT || undefined,
      forcePathStyle: env.STORAGE_FORCE_PATH_STYLE,
      credentials:
        env.STORAGE_ACCESS_KEY_ID && env.STORAGE_SECRET_ACCESS_KEY
          ? {
              accessKeyId: env.STORAGE_ACCESS_KEY_ID,
              secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
            }
          : undefined,
    });
  }
  return s3Client;
}

async function streamToBuffer(body: unknown): Promise<Buffer> {
  // The SDK's Body type varies by runtime (Node Readable, web ReadableStream,
  // or Blob); byteArray() is the one method all of them support uniformly.
  const typed = body as { transformToByteArray: () => Promise<Uint8Array> };
  return Buffer.from(await typed.transformToByteArray());
}

export async function saveFile(
  buffer: Buffer,
  originalFilename: string,
): Promise<{ storageKey: string }> {
  const ext = path.extname(originalFilename);
  const storageKey = `${randomUUID()}${ext}`;

  if (usingLocalStorage()) {
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOAD_DIR, storageKey), buffer);
    return { storageKey };
  }

  await getS3Client().send(
    new PutObjectCommand({
      Bucket: env.STORAGE_BUCKET,
      Key: storageKey,
      Body: buffer,
    }),
  );
  return { storageKey };
}

export async function readFileByKey(storageKey: string): Promise<Buffer> {
  if (usingLocalStorage()) {
    return readFile(path.join(LOCAL_UPLOAD_DIR, storageKey));
  }

  const result = await getS3Client().send(
    new GetObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: storageKey }),
  );
  return streamToBuffer(result.Body);
}

export async function deleteFileByKey(storageKey: string): Promise<void> {
  if (usingLocalStorage()) {
    await unlink(path.join(LOCAL_UPLOAD_DIR, storageKey)).catch(() => undefined);
    return;
  }

  await getS3Client()
    .send(new DeleteObjectCommand({ Bucket: env.STORAGE_BUCKET, Key: storageKey }))
    .catch(() => undefined);
}
