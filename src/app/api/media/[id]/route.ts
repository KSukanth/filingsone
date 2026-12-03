import { NextResponse, type NextRequest } from 'next/server';
import { readImage } from '@/lib/cms/media';
import { isDatabaseConfigured } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isDatabaseConfigured()) return new NextResponse(null, { status: 404 });
  const image = await readImage(id).catch(() => null);
  if (!image) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(image.data), {
    headers: {
      'Content-Type': image.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
    },
  });
}
