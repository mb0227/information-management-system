import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST: Mark or update attendance for a student on a date
export async function POST(req) {
  try {
    const { studentId, classId, date, status } = await req.json();
    if (!studentId || !classId || !date || !status) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    const dateObj = new Date(date);
    const attendance = await prisma.attendance.upsert({
      where: {
        studentId_classId_date: {
          studentId: Number(studentId),
          classId: Number(classId),
          date: dateObj,
        },
      },
      update: { status },
      create: { studentId: Number(studentId), classId: Number(classId), date: dateObj, status }
    });
    return NextResponse.json({ attendance });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to mark attendance' }, { status: 500 });
  }
}

// DELETE: Unmark attendance
export async function DELETE(req) {
  try {
    const { studentId, classId, date } = await req.json();
    if (!studentId || !classId || !date) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    const dateObj = new Date(date);
    await prisma.attendance.deleteMany({
      where: {
        studentId: Number(studentId),
        classId: Number(classId),
        date: dateObj,
      }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unmark attendance' }, { status: 500 });
  }
}