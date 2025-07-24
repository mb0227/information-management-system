import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile } from 'fs/promises';
import path from 'path';

// Helper to parse multipart/form-data (simple version)
export const config = { api: { bodyParser: false } };

export async function POST(req, { params }) {
  const { id } = await params;
  // Parse multipart data
  const formData = await req.formData();
  const file = formData.get('file');
  const studentId = formData.get('studentId'); // You should get from auth/session in practice

  if (!file || !studentId) {
    return NextResponse.json({ error: 'Missing file or studentId' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `${Date.now()}-${file.name}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'submissions');
  await writeFile(path.join(uploadDir, fileName), buffer);

  const fileUrl = `/uploads/submissions/${fileName}`;

  await prisma.submission.create({
    data: {
      assignmentId: Number(id),
      studentId: Number(studentId),
      fileUrl,
      fileName: file.name
    }
  });

  return NextResponse.json({ success: true });
}