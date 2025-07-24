import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    await prisma.class.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete class' }, { status: 500 });
  }
}

// Allows updating class info and schedules (add, remove)
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { name, teacherId, room, scheduleIds = [], addSchedule, removeScheduleIds = [] } = await req.json();
    if (!name || !teacherId || !room || (scheduleIds.length === 0 && !addSchedule)) {
      return NextResponse.json({ error: 'All fields and at least one schedule are required' }, { status: 400 });
    }
    // Add new schedule if provided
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

    // Update class and set schedules
    const updatedClass = await prisma.class.update({
      where: { id: Number(id) },
      data: {
        name,
        teacherId: Number(teacherId),
        room,
        schedules: {
          set: allScheduleIds.map(id => ({ id: Number(id) }))
        }
      },
      include: {
        teacher: { include: { user: true } },
        schedules: true
      }
    });

    return NextResponse.json({ class: updatedClass });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update class' }, { status: 500 });
  }
}