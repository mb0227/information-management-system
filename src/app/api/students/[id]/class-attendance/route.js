import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: For all student's classes, get total attendance marked and student's presents
export async function GET(req, { params }) {
  const { id } = await params;
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: Number(id) },
      select: { classId: true }
    });
    const classIds = enrollments.map(e => e.classId);
    const result = [];
    for (const classId of classIds) {
      const allAttendance = await prisma.attendance.findMany({
        where: { classId },
        select: { date: true }
      });
      const markedDates = new Set(allAttendance.map(a => a.date.toISOString().slice(0, 10)));
      const studentPresent = await prisma.attendance.count({
        where: {
          classId,
          studentId: Number(id),
          status: 'Present'
        }
      });
      result.push({
        classId,
        totalMarked: markedDates.size,
        studentPresent
      });
    }
    return NextResponse.json({ attendance: result });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
  }
}