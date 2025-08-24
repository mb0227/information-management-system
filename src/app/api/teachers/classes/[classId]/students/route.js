import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/teachers/classes/:classId/students
export async function GET(req, { params }) {
  const { classId } = await params;
  const enrollments = await prisma.enrollment.findMany({
    where: { classId: Number(classId) },
    include: { student: { include: { user: true } } },
    orderBy: { id: 'asc' }
  });
  const students = enrollments.map(e => ({
    id: e.student.id,
    name: e.student.name,
    user: { email: e.student.user.email }
  }));
  return NextResponse.json({ students });
}