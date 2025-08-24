import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/:id/class-attendance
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
        select: { dateTime: true }
      });
      const markedSlots = new Set(allAttendance.map(a => 
        typeof a.dateTime === 'string'
          ? a.dateTime
          : a.dateTime.toISOString()
      ));

      const studentPresent = await prisma.attendance.count({
        where: {
          classId,
          studentId: Number(id),
          status: 'Present'
        }
      });

      result.push({
        classId,
        totalMarked: markedSlots.size,
        studentPresent
      });
    }

    return NextResponse.json({ attendance: result });
  } catch (error) {
    console.log(error.message);
    return NextResponse.json({ error: 'Failed to fetch attendance: ' + error.message }, { status: 500 });
  }
}