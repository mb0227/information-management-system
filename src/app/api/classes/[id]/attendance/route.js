import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: All attendances for a class on a specific date (optional ?date=YYYY-MM-DD)
export async function GET(req, { params }) {
  const { id } = await params;
  const url = new URL(req.url);
  const dateStr = url.searchParams.get('date');
  let where = { classId: Number(id) };
  if (dateStr) {
    // Find attendance for this date only
    const date = new Date(dateStr);
    const nextDay = new Date(dateStr);
    nextDay.setDate(date.getDate() + 1);
    where.date = { gte: date, lt: nextDay };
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