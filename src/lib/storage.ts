import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { env } from './env';

const LOCAL_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function usingLocalStorage(): boolean {
  return !env.STORAGE_BUCKET;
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

  // Real object storage (S3-compatible) integration point — swap in an SDK
  // call here when STORAGE_BUCKET and friends are configured.
  throw new Error('Remote object storage is not yet configured');
}

export async function readFileByKey(storageKey: string): Promise<Buffer> {
  if (usingLocalStorage()) {
    return readFile(path.join(LOCAL_UPLOAD_DIR, storageKey));
  }
  throw new Error('Remote object storage is not yet configured');
}

export async function deleteFileByKey(storageKey: string): Promise<void> {
  if (usingLocalStorage()) {
    await unlink(path.join(LOCAL_UPLOAD_DIR, storageKey)).catch(() => undefined);
    return;
  }
  throw new Error('Remote object storage is not yet configured');
}
