import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/classes/:id/attendance
export async function GET(req, { params }) {
  const { id } = await params;
  const url = new URL(req.url);
  const dateTime = url.searchParams.get('dateTime');
  const date = url.searchParams.get('date');
  let where = { classId: Number(id) };

  if (dateTime) {
    let dt = dateTime;
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(dt)) {
      dt = dt + "Z";
    }
    where.dateTime = dt;
  } else if (date) {
    const start = date + "T00:00:00Z";
    const end = date + "T23:59:59Z";
    where.dateTime = { gte: start, lte: end };
  }

  try {
    const attendance = await prisma.attendance.findMany({
      where,
      include: { student: { include: { user: true } } }
    });
    return NextResponse.json({ attendance });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch attendance' }, { status: 500 });
  }
}