import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: /api/teachers/classes/[classId]/grades
export async function GET(req, { params }) {
  const { classId } = await params;
  const enrollments = await prisma.enrollment.findMany({
    where: { classId: Number(classId) },
    include: {
      student: {
        include: {
          user: true,
          grades: { where: { classId: Number(classId) } }
        }
      }
    }
  });

  const data = enrollments.map(e => ({
    studentId: e.student.id,
    name: e.student.name,
    email: e.student.user.email,
    grade: e.student.grades[0]?.value || null,
    gradedAt: e.student.grades[0]?.gradedAt || null
  }));
  return NextResponse.json({ grades: data });
}

export async function PATCH(req, { params }) {
  const { classId } = await params;
  const { studentId, value } = await req.json();
  if (!studentId || value == null) return NextResponse.json({ error: 'Missing data' }, { status: 400 });

  // Upsert grade (update if exists, else create)
  const grade = await prisma.grade.upsert({
    where: { studentId_classId: { studentId, classId: Number(classId) } },
    update: { value, gradedAt: new Date() },
    create: { studentId, classId: Number(classId), value, gradedAt: new Date() }
  });

  return NextResponse.json({ grade });
}