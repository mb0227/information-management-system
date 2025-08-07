import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/[id]/grades
export async function GET(req, { params }) {
  const { id } = await params;
  const grades = await prisma.grade.findMany({
    where: { studentId: Number(id) },
    include: {
      class: {
        include: {
          teacher: { include: { user: true } }
        }
      }
    }
  });
  // Format for frontend
  const result = grades.map(g => ({
    classId: g.classId,
    className: g.class.name,
    teacherName: g.class.teacher?.name || g.class.teacher?.user?.name || '',
    value: g.value,
    gradedAt: g.gradedAt
  }));
  return NextResponse.json({ grades: result });
}