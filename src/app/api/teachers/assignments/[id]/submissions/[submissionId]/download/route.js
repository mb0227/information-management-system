import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

// GET /api/teachers/assignments/:id/submissions/:submissionId/download
export async function GET(req, { params }) {
  const { submissionId } = await params;
  const submission = await prisma.submission.findUnique({
    where: { id: Number(submissionId) }
  });
  if (!submission || !submission.fileUrl) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const absPath = path.join(process.cwd(), 'public', submission.fileUrl);
  if (!fs.existsSync(absPath)) {
    return NextResponse.json({ error: 'File missing' }, { status: 404 });
  }
  const buffer = fs.readFileSync(absPath);
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${submission.fileName || 'submission'}"`
    }
  });
}