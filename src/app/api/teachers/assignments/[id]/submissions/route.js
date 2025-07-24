import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teacher/assignments/[id]/submissions
export async function GET(req, { params }) {
  const { id } = await params;
  const submissions = await prisma.submission.findMany({
    where: { assignmentId: Number(id) },
    include: {
      student: { include: { user: true } }
    }
  });
  return NextResponse.json({ submissions });
}