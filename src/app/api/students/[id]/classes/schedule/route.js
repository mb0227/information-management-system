import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/students/[id]/classes/schedule
export async function GET(req, { params }) {
  const { id } = await params;

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: Number(id) },
    include: {
      class: {
        include: {
          teacher: true,
          schedules: true
        }
      }
    }
  });

  const schedules = [];
  enrollments.forEach(e => {
    const cls = e.class;
    const teacherName = cls.teacher?.name || '';
    (cls.schedules || []).forEach(sch => {
      schedules.push({
        className: cls.name,
        room: cls.room,
        teacherName,
        term: sch.term,
        weekday: sch.weekday,
        startTime: sch.startTime,
        endTime: sch.endTime
      });
    });
  });

  return NextResponse.json({ schedules });
}