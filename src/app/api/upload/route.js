import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';

export const config = { api: { bodyParser: false } };

// POST /api/upload
export async function POST(req) {
  const formData = await req.formData();
  const file = formData.get('file');
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `${Date.now()}-${file.name}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'resources');
  await writeFile(path.join(uploadDir, fileName), buffer);
  const url = `/uploads/resources/${fileName}`;
  return NextResponse.json({ url });
}