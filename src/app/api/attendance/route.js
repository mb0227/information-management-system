import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// POST /api/attendance
export async function POST(req) {
  try {
    const { studentId, classId, dateTime, status } = await req.json();
    if (!studentId || !classId || !dateTime || !status) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }
    let dt = dateTime;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(dt)) {
      dt = dt + "Z";
    }
    // Validate final format
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(dt)) {
      return NextResponse.json({ error: 'Invalid date/time format, please use YYYY-MM-DDTHH:mm:ss' }, { status: 400 });
    }
    const attendance = await prisma.attendance.upsert({
      where: {
        studentId_classId_dateTime: {
          studentId: Number(studentId),
          classId: Number(classId),
          dateTime: dt,
        },
      },
      update: { status },
      create: { studentId: Number(studentId), classId: Number(classId), dateTime: dt, status }
    });
    return NextResponse.json({ attendance });
  } catch (error) {
    console.log(error.message);
    return NextResponse.json({ error: 'Failed to mark attendance' }, { status: 500 });
  }
}

// DELETE /api/attendance
export async function DELETE(req) {
  try {
    const { studentId, classId, dateTime } = await req.json();
    if (!studentId || !classId || !dateTime) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });    }
    let dt = dateTime;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(dt)) {
      dt = dt + "Z";
    }
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(dt)) {
      return NextResponse.json({ error: 'Invalid date/time format, please use YYYY-MM-DDTHH:mm:ss' }, { status: 400 });
    }
    await prisma.attendance.deleteMany({
      where: {
        studentId: Number(studentId),
        classId: Number(classId),
        dateTime: dt,
      }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to unmark attendance' }, { status: 500 });
  }
}