import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: /api/teachers/classes/[classId]/grades/[studentId]
export async function GET(req, { params }) {
  const { classId, studentId } = await params;
  const grade = await prisma.grade.findUnique({
    where: { studentId_classId: { studentId: Number(studentId), classId: Number(classId) } }
  });
  return NextResponse.json({ grade });
}