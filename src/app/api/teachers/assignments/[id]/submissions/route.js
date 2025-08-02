import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/assignments/[id]/submissions
export async function GET(req, { params }) {
  const { id } = params;
  const submissions = await prisma.submission.findMany({
    where: { assignmentId: Number(id) },
    orderBy: [{ studentId: 'asc' }, { submittedAt: 'desc' }],
    include: {
      student: { include: { user: true } }
    }
  });

  const latestByStudent = [];
  const seen = new Set();
  for (const s of submissions) {
    if (!seen.has(s.studentId)) {
      latestByStudent.push(s);
      seen.add(s.studentId);
    }
  }
  return NextResponse.json({ submissions: latestByStudent });
}