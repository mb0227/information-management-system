import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/schedules
export async function GET() {
  try {
    const schedules = await prisma.schedule.findMany({ include: { classes: true } });
    return NextResponse.json({ schedules });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    return NextResponse.json({ error: 'Failed to fetch schedules' }, { status: 500 });
  }
}

// POST /api/schedules
export async function POST(request) {
  try {
    const { term, weekday, startTime, endTime } = await request.json();
    if (!term || !weekday || !startTime || !endTime) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }
    const schedule = await prisma.schedule.create({ data: { term, weekday, startTime, endTime } });
    return NextResponse.json({ schedule });
  } catch (error) {
    console.error('Error creating schedule:', error);
    return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 });
  }
}

// DELETE /api/schedules
export async function DELETE() {
  try {
    const allClasses = await prisma.class.findMany({ select: { id: true } });
    for (const cls of allClasses) {
      await prisma.class.update({
        where: { id: cls.id },
        data: { schedules: { set: [] } }
      });
    }
    const deleted = await prisma.schedule.deleteMany({});
    return NextResponse.json({ deleted: deleted.count });
  } catch (error) {
    console.error('Error deleting all schedules:', error);
    return NextResponse.json({ error: 'Failed to delete all schedules' }, { status: 500 });
  }
}