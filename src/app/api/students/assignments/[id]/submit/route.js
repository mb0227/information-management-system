import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile } from 'fs/promises';
import fs from 'fs';
import path from 'path';

export const config = { api: { bodyParser: false } };

export async function POST(req, { params }) {
  const { id } = params;
  const formData = await req.formData();
  const file = formData.get('file');
  const studentId = Number(formData.get('studentId'));

  if (!file || !studentId) {
    return NextResponse.json({ error: 'Missing file or studentId' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `${Date.now()}-${file.name}`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'submissions');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const filePath = path.join(uploadDir, fileName);
  await writeFile(filePath, buffer);

  const fileUrl = `/uploads/submissions/${fileName}`;

  const prev = await prisma.submission.findFirst({
    where: { assignmentId: Number(id), studentId }
  });

  if (prev) {
    if (prev.fileUrl) {
      const oldPath = path.join(process.cwd(), 'public', prev.fileUrl);
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch {}
      }
    }
    await prisma.submission.update({
      where: { id: prev.id },
      data: { fileUrl, fileName: file.name, submittedAt: new Date() }
    });
    return NextResponse.json({ success: true, updated: true });
  } else {
    await prisma.submission.create({
      data: {
        assignmentId: Number(id),
        studentId,
        fileUrl,
        fileName: file.name,
        submittedAt: new Date()
      }
    });
    return NextResponse.json({ success: true, created: true });
  }
}