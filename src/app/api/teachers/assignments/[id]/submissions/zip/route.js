import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import archiver from 'archiver';
import fs from 'fs';
import path from 'path';

export async function GET(req, { params }) {
  const { id } = await params;
  const submissions = await prisma.submission.findMany({
    where: { assignmentId: Number(id) },
    select: { fileUrl: true, fileName: true, id: true }
  });

  const archive = archiver('zip', { zlib: { level: 9 } });
  const chunks = [];

  archive.on('data', chunk => chunks.push(chunk));
  archive.on('warning', err => { if (err.code !== 'ENOENT') throw err; });
  archive.on('error', err => { throw err; });

  for (const sub of submissions) {
    if (sub.fileUrl) {
      const absPath = path.join(process.cwd(), 'public', sub.fileUrl);
      if (fs.existsSync(absPath)) {
        archive.file(absPath, { name: sub.fileName || `submission-${sub.id}` });
      }
    }
  }

  await archive.finalize();

  await new Promise(resolve => archive.on('end', resolve));
  const buffer = Buffer.concat(chunks);

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="assignment-${id}-submissions.zip"`,
    }
  });
}