import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all classes with teacher and schedules
export async function GET() {
  const classes = await prisma.class.findMany({
    include: {
      teacher: { include: { user: true } },
      schedules: true
    }
  });
  return NextResponse.json({ classes });
}

// POST: Add class and associate with selected schedules (and optionally add a new schedule)
export async function POST(req) {
  try {
    const { name, teacherId, room, scheduleIds = [], addSchedule } = await req.json();
    if (!name || !teacherId || !room || (scheduleIds.length === 0 && !addSchedule)) {
      return NextResponse.json({ error: 'All fields and at least one schedule are required' }, { status: 400 });
    }
    // If a new schedule is being added, create it first
    let newScheduleId = null;
    if (addSchedule) {
      const sch = await prisma.schedule.create({
        data: {
          term: addSchedule.term,
          weekday: addSchedule.weekday,
          startTime: addSchedule.startTime,
          endTime: addSchedule.endTime,
          class: undefined // not linked yet
        }
      });
      newScheduleId = sch.id;
    }
    const allScheduleIds = [...scheduleIds];
    if (newScheduleId) allScheduleIds.push(newScheduleId);

    const newClass = await prisma.class.create({
      data: {
        name,
        teacherId: Number(teacherId),
        room,
        schedules: {
          connect: allScheduleIds.map(id => ({ id: Number(id) }))
        }
      },
      include: {
        teacher: { include: { user: true } },
        schedules: true
      }
    });
    return NextResponse.json({ class: newClass });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add class' }, { status: 500 });
  }
}