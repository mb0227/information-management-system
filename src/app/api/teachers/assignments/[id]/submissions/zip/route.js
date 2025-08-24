import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';
import { PassThrough } from 'stream';

// GET /api/teachers/assignments/:id/submissions/zip
export async function GET(req, { params }) {
  const { id } = params;
  const submissions = await prisma.submission.findMany({
    where: { assignmentId: Number(id) },
    select: { fileUrl: true, fileName: true, id: true }
  });

  const stream = new PassThrough();
  const archive = archiver('zip', { zlib: { level: 9 } });

  archive.pipe(stream);

  for (const sub of submissions) {
    if (sub.fileUrl) {
      const absPath = path.join(process.cwd(), 'public', sub.fileUrl);
      if (fs.existsSync(absPath)) {
        archive.file(absPath, { name: sub.fileName || `submission-${sub.id}` });
      }
    }
  }

  await archive.finalize();

  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  const buffer = Buffer.concat(chunks);

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="assignment-${id}-submissions.zip"`,
    }
  });
}