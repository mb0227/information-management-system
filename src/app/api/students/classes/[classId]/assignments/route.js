import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/classes/[classId]/assignments
// Must pass studentId as ?studentId=...
export async function GET(req, { params }) {
  const { classId } = await params;
  const { searchParams } = new URL(req.url);
  const studentId = Number(searchParams.get('studentId'));
  const assignments = await prisma.assignment.findMany({
    where: { classId: Number(classId) },
    orderBy: { dueDate: 'desc' },
    include: {
      submissions: studentId
        ? { where: { studentId }, take: 1 }
        : false
    }
  });
  // Merge student's submission into each assignment as mySubmission
  const result = assignments.map(a => ({
    ...a,
    mySubmission: a.submissions?.[0] || null
  }));
  return NextResponse.json({ assignments: result });
}