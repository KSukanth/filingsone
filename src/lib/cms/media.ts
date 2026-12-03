import 'server-only';
import { GridFSBucket, ObjectId } from 'mongodb';
import { getDb } from '@/lib/db';

/** Featured images, stored in GridFS (bucket "media") and served from /api/media/<id>. */

const ALLOWED: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function sniff(bytes: Uint8Array): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

async function bucket() {
  return new GridFSBucket(await getDb(), { bucketName: 'media' });
}

export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Images must be 4 MB or smaller.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type || !ALLOWED[type]) throw new Error('Upload a JPEG, PNG or WebP image.');
  const b = await bucket();
  const id = new ObjectId();
  await new Promise<void>((resolve, reject) => {
    const stream = b.openUploadStreamWithId(id, `${id.toHexString()}.${ALLOWED[type]}`, { metadata: { contentType: type } });
    stream.on('error', reject).on('finish', () => resolve());
    stream.end(Buffer.from(bytes));
  });
  return id.toHexString();
}

export async function readImage(id: string): Promise<{ data: Buffer; contentType: string } | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  const b = await bucket();
  const [file] = await b.find({ _id: new ObjectId(id) }).toArray();
  if (!file) return null;
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    b.openDownloadStream(file._id).on('data', (c: Buffer) => chunks.push(c)).on('error', reject).on('end', () => resolve());
  });
  return { data: Buffer.concat(chunks), contentType: (file.metadata?.contentType as string) || 'application/octet-stream' };
}

export async function deleteImage(id: string): Promise<void> {
  if (!/^[a-f\d]{24}$/i.test(id)) return;
  try {
    await (await bucket()).delete(new ObjectId(id));
  } catch {
    // already gone
  }
}
